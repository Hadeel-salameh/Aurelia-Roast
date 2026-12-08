import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { fail, handleError, ok } from "@/lib/server/http";
import { publicReservation } from "@/lib/server/dto";
import { tokenMatches } from "@/lib/server/codes";
import { rateLimit, tooManyRequests } from "@/lib/server/rate-limit";
import type { ReservationDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

const CODE_RE = /^RSV-[A-Z0-9]{4,12}$/;

/**
 * GET /api/reservations/RSV-XXXXXX[?token=…] — reservation lookup.
 *
 * A confirmation code on its own is a *weak* identifier. Without the booking
 * token the response is masked (name, phone, email, notes redacted) so the
 * endpoint cannot be used to harvest guest data; the token holder sees the
 * full record.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const limit = rateLimit(request, { key: "reservations:lookup", limit: 30, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const { code } = await params;
    const normalised = decodeURIComponent(code).trim().toUpperCase();
    if (!CODE_RE.test(normalised)) {
      return fail("That confirmation code doesn't look right.", 422);
    }

    const db = getDb();
    const [row] = await db
      .select()
      .from(schema.reservations)
      .where(eq(schema.reservations.confirmationCode, normalised))
      .limit(1);

    if (!row) return fail("No reservation found for that code.", 404);

    const token = new URL(request.url).searchParams.get("token");
    if (tokenMatches(token, row.cancelTokenHash)) {
      const dto: ReservationDTO = {
        confirmationCode: row.confirmationCode,
        locationSlug: row.locationSlug,
        guestName: row.guestName,
        guestPhone: row.guestPhone,
        reservationDate: row.reservationDate,
        reservationTime: row.reservationTime,
        guests: row.guests,
        seatingZone: row.seatingZone,
        notes: row.notes,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
      };
      return ok(dto);
    }

    return ok(publicReservation(row));
  } catch (err) {
    return handleError(err);
  }
}

/**
 * DELETE /api/reservations/RSV-XXXXXX?token=… — guest-initiated cancellation.
 * Requires the booking token: a guessed code must never cancel a real table.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const limit = rateLimit(request, { key: "reservations:cancel", limit: 15, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const { code } = await params;
    const normalised = decodeURIComponent(code).trim().toUpperCase();
    if (!CODE_RE.test(normalised)) {
      return fail("That confirmation code doesn't look right.", 422);
    }

    const db = getDb();
    const [existing] = await db
      .select({ tokenHash: schema.reservations.cancelTokenHash })
      .from(schema.reservations)
      .where(eq(schema.reservations.confirmationCode, normalised))
      .limit(1);

    if (!existing) return fail("No reservation found for that code.", 404);

    const token =
      new URL(request.url).searchParams.get("token") ?? request.headers.get("x-booking-token");
    if (!tokenMatches(token, existing.tokenHash)) {
      return fail("This cancellation link is not valid.", 403);
    }

    const rows = await db
      .update(schema.reservations)
      .set({ status: "cancelled" })
      .where(eq(schema.reservations.confirmationCode, normalised))
      .returning({ code: schema.reservations.confirmationCode, status: schema.reservations.status });

    if (!rows[0]) return fail("No reservation found for that code.", 404);
    return ok(rows[0]);
  } catch (err) {
    return handleError(err);
  }
}
