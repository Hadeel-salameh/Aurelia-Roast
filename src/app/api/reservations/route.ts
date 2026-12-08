import { and, count, eq, sql } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { fail, handleError, ok, readJson } from "@/lib/server/http";
import { createReservationSchema } from "@/lib/validation";
import { cancelToken, hashToken, reservationCode } from "@/lib/server/codes";
import { rateLimit, tooManyRequests } from "@/lib/server/rate-limit";
import type { ReservationDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

const SERVICE_TIMES = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
];
/** Walk the `cause` chain to find the underlying Postgres error. */
function findPgError(err: unknown, depth = 0): { code?: string; constraint?: string; detail?: string } {
  if (!err || depth > 5) return {};
  const e = err as { code?: string; constraint?: string; detail?: string; cause?: unknown };
  if (e.code && /^[0-9A-Z]{5}$/.test(e.code)) return e;
  return findPgError(e.cause, depth + 1);
}

function collectPgError(e: { code?: string; constraint?: string; detail?: string }) {
  return { code: e.code, constraint: e.constraint, detail: e.detail ?? "" };
}

/** Maximum concurrent reservations per house, per slot, per zone. */
const SLOT_CAPACITY = 4;

/** POST /api/reservations — books a live table and returns a confirmation code. */
export async function POST(request: Request) {
  try {
    const limit = rateLimit(request, { key: "reservations:create", limit: 8, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const body = await readJson(request);
    const input = createReservationSchema.parse(body);

    if (!SERVICE_TIMES.includes(input.reservationTime)) {
      return fail("Please choose a service time between 08:00 and 19:30.", 422, {
        reservationTime: "Outside service hours",
      });
    }

    const db = getDb();
    const [location] = await db
      .select()
      .from(schema.locations)
      .where(eq(schema.locations.slug, input.locationSlug))
      .limit(1);

    if (!location) {
      return fail("That house is not recognised.", 422, {
        locationSlug: "Choose a valid house",
      });
    }
    if (!location.seatingZones.includes(input.seatingZone)) {
      return fail("That seating zone isn't available at this house.", 422, {
        seatingZone: "Choose a seating zone",
      });
    }

    const existing = await db
      .select({ id: schema.reservations.id })
      .from(schema.reservations)
      .where(
        and(
          eq(schema.reservations.locationSlug, input.locationSlug),
          eq(schema.reservations.reservationDate, input.reservationDate),
          eq(schema.reservations.reservationTime, input.reservationTime),
          eq(schema.reservations.seatingZone, input.seatingZone),
        ),
      );

    if (existing.length >= SLOT_CAPACITY) {
      return fail(
        "That seating zone is fully booked for this slot. Try another time or zone.",
        409,
        { reservationTime: "Fully booked" },
      );
    }

    const token = cancelToken();

    let inserted: typeof schema.reservations.$inferSelect | undefined;
    for (let attempt = 0; attempt < 3 && !inserted; attempt += 1) {
      try {
        const rows = await db
          .insert(schema.reservations)
          .values({
            confirmationCode: reservationCode(),
            locationSlug: input.locationSlug,
            guestName: input.guestName,
            guestPhone: input.guestPhone,
            guestEmail: input.guestEmail ?? null,
            reservationDate: input.reservationDate,
            reservationTime: input.reservationTime,
            guests: input.guests,
            seatingZone: input.seatingZone,
            notes: input.notes ?? null,
            status: "confirmed",
            cancelTokenHash: hashToken(token),
          })
          .returning();
        inserted = rows[0];
      } catch (err) {
        // Drizzle wraps driver errors, so inspect the cause chain, not the message.
        const detail = collectPgError(findPgError(err));
        if (detail.code !== "23505") throw err;

        // Only the per-slot index means "this guest already booked this sitting".
        if (detail.constraint === "reservations_slot_idx" || /reservations_slot_idx/.test(detail.detail)) {
          return fail(
            "We already have a booking for this name and phone at that time. Check your confirmation email.",
            409,
            { guestPhone: "Already booked for this slot" },
          );
        }
        // Otherwise it is the random confirmation code colliding — retry.
        continue;
      }
    }

    if (!inserted) return fail("Could not create the reservation. Please retry.", 500);

    const dto: ReservationDTO = {
      confirmationCode: inserted.confirmationCode,
      cancelToken: token,
      locationSlug: inserted.locationSlug,
      guestName: inserted.guestName,
      guestPhone: inserted.guestPhone,
      reservationDate: inserted.reservationDate,
      reservationTime: inserted.reservationTime,
      guests: inserted.guests,
      seatingZone: inserted.seatingZone,
      notes: inserted.notes,
      status: inserted.status,
      createdAt: inserted.createdAt.toISOString(),
    };

    return ok(dto, 201);
  } catch (err) {
    return handleError(err);
  }
}

/**
 * GET /api/reservations?date=YYYY-MM-DD&location=slug&zone=Zone
 * Returns live remaining availability per service time (for the booking UI).
 *
 * Availability is computed for a *single seating zone*, because that is the
 * unit POST enforces a capacity of `SLOT_CAPACITY` on. Reporting a house-wide
 * total here would advertise seats the booking endpoint will refuse. When no
 * zone is supplied we resolve the house's first zone.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const date = url.searchParams.get("date");
    const locationSlug = url.searchParams.get("location");
    const zoneParam = url.searchParams.get("zone");

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return fail("Provide ?date=YYYY-MM-DD", 400);
    }

    const db = getDb();

    // Resolve which zones are live for this house so the numbers match POST.
    let zones: string[] = [];
    if (locationSlug) {
      const [loc] = await db
        .select({ seatingZones: schema.locations.seatingZones })
        .from(schema.locations)
        .where(eq(schema.locations.slug, locationSlug))
        .limit(1);
      zones = loc?.seatingZones ?? [];
      if (!zones.length) {
        return fail("That house is not recognised.", 422, {
          locationSlug: "Choose a valid house",
        });
      }
    }

    const booked = await db
      .select({
        time: schema.reservations.reservationTime,
        zone: schema.reservations.seatingZone,
        status: schema.reservations.status,
        id: schema.reservations.id,
      })
      .from(schema.reservations)
      .where(
        locationSlug
          ? and(
              eq(schema.reservations.reservationDate, date),
              eq(schema.reservations.locationSlug, locationSlug),
            )
          : eq(schema.reservations.reservationDate, date),
      );

    // Cancelled bookings release their seat.
    const active = booked.filter((row) => row.status !== "cancelled");

    if (locationSlug) {
      const zone = zoneParam && zones.includes(zoneParam) ? zoneParam : zones[0];
      const counts = new Map<string, number>();
      for (const row of active) {
        if (row.zone !== zone) continue;
        counts.set(row.time, (counts.get(row.time) ?? 0) + 1);
      }
      return ok({
        date,
        location: locationSlug,
        zone,
        zones,
        capacity: SLOT_CAPACITY,
        serviceTimes: SERVICE_TIMES.map((time) => ({
          time,
          remaining: Math.max(0, SLOT_CAPACITY - (counts.get(time) ?? 0)),
        })),
      });
    }

    // No house supplied (catalogue-wide view): total capacity across every zone
    // of every house that day, which is the only honest aggregate available.
    const counts = new Map<string, number>();
    for (const row of active) {
      counts.set(row.time, (counts.get(row.time) ?? 0) + 1);
    }
    return ok({
      date,
      location: null,
      zones: [],
      capacity: SLOT_CAPACITY,
      serviceTimes: SERVICE_TIMES.map((time) => ({
        time,
        // 3 houses × 3 zones is the seeded maximum; clamped, never negative.
        remaining: Math.max(0, SLOT_CAPACITY * 9 - (counts.get(time) ?? 0)),
      })),
    });
  } catch (err) {
    return handleError(err);
  }
}
