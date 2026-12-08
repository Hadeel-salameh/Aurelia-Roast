import type { OrderDTO, ReservationDTO } from "@/lib/types";

/**
 * Data-minimisation helpers.
 *
 * A confirmation code alone must not unlock a stranger's personal data — codes
 * are short enough to be guessed at volume. Anything returned to an
 * unauthenticated caller is therefore masked, and the full record is only
 * released to the holder of the opaque `cancelToken` (issued once, at booking).
 */

export function maskName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .map((p, i) => (i === 0 ? p : `${p.charAt(0).toUpperCase()}${".".repeat(Math.max(1, p.length - 1))}`))
    .join(" ");
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length <= 4) return "•".repeat(Math.max(4, digits.length));
  const tail = digits.slice(-4);
  return `${"•".repeat(Math.min(8, digits.length - 4))}${tail}`;
}

export function maskEmail(email: string | null): string | null {
  if (!email) return null;
  const [user, domain] = email.split("@");
  if (!domain) return "•••";
  return `${user.slice(0, 1)}${"•".repeat(Math.max(2, user.length - 1))}@${domain}`;
}

export function publicReservation(row: {
  confirmationCode: string;
  locationSlug: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  reservationDate: string;
  reservationTime: string;
  guests: number;
  seatingZone: string;
  notes: string | null;
  status: string;
  createdAt: Date;
}): ReservationDTO {
  return {
    confirmationCode: row.confirmationCode,
    locationSlug: row.locationSlug,
    guestName: maskName(row.guestName),
    guestPhone: maskPhone(row.guestPhone),
    reservationDate: row.reservationDate,
    reservationTime: row.reservationTime,
    guests: row.guests,
    seatingZone: row.seatingZone,
    // Free-text notes routinely contain medical/personal detail — never public.
    notes: null,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Same idea for orders: the code proves the order exists, not who placed it. */
export function publicOrder(dto: OrderDTO): OrderDTO {
  return {
    ...dto,
    customerName: maskName(dto.customerName),
    customerEmail: maskEmail(dto.customerEmail) ?? dto.customerEmail,
    customerPhone: maskPhone(dto.customerPhone),
    addressLine1: dto.addressLine1 ? maskName(dto.addressLine1) : dto.addressLine1,
    addressLine2: dto.addressLine2 ? maskName(dto.addressLine2) : dto.addressLine2,
    notes: null,
  };
}
