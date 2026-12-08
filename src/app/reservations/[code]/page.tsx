import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { tokenMatches } from "@/lib/server/codes";
import { maskName, maskPhone } from "@/lib/server/dto";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reservation",
  robots: { index: false, follow: false },
};

export default async function ReservationPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { code } = await params;
  const { token } = await searchParams;
  const normalised = decodeURIComponent(code).trim().toUpperCase();

  if (!/^RSV-[A-Z0-9]{4,12}$/.test(normalised)) notFound();

  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.reservations)
    .where(eq(schema.reservations.confirmationCode, normalised))
    .limit(1);

  if (!row) notFound();

  // Only the token holder sees the unmasked record — a shared/guessed code shows
  // a redacted version, so this page can never leak a guest's contact details.
  const verified = tokenMatches(token, row.cancelTokenHash);
  const displayName = verified ? row.guestName : maskName(row.guestName);
  const displayPhone = verified ? row.guestPhone : maskPhone(row.guestPhone);
  const displayNotes = verified ? row.notes : null;

  const [location] = await db
    .select()
    .from(schema.locations)
    .where(eq(schema.locations.slug, row.locationSlug))
    .limit(1);

  return (
    <main className="lookup">
      <div className="lookup__card">
        <span className="eyebrow" style={{ color: "var(--gold)" }}>
          Reservation · {row.status}
        </span>
        <h1>Your table at {location?.name ?? row.locationSlug}.</h1>
        <p>
          Booked under <strong style={{ color: "var(--cream-2)" }}>{displayName}</strong>
          . Show this code at the host desk — we hold tables for fifteen minutes
          past the booked time.
        </p>

        <div className="lookup__code" style={{ letterSpacing: "0.16em" }}>
          {row.confirmationCode}
        </div>

        <div className="lookup__result">
          <div className="lookup__items" style={{ borderTop: 0, paddingTop: 0 }}>
            <div>
              <span>Date</span>
              <span>
                {new Date(`${row.reservationDate}T12:00:00`).toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div>
              <span>Time</span>
              <span>{row.reservationTime}</span>
            </div>
            <div>
              <span>Guests</span>
              <span>{row.guests}</span>
            </div>
            <div>
              <span>Seating</span>
              <span>{row.seatingZone}</span>
            </div>
            <div>
              <span>Phone</span>
              <span>{displayPhone}</span>
            </div>
            {location && (
              <div>
                <span>Address</span>
                <span style={{ textAlign: "right" }}>
                  {location.addressLine1}, {location.addressLine2} · {location.postcode}
                </span>
              </div>
            )}
            {displayNotes && (
              <div>
                <span>Notes</span>
                <span style={{ textAlign: "right", opacity: 0.7 }}>{displayNotes}</span>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <Link href="/" className="lookup__back">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 2L3 7l6 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to the house
          </Link>
          <Link href="/reservations/lookup" className="lookup__back">
            Look up another booking
          </Link>
        </div>
      </div>
    </main>
  );
}
