import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I/O/0/1 ambiguity

function token(len: number) {
  let out = "";
  for (let i = 0; i < len; i += 1) out += ALPHABET[randomInt(0, ALPHABET.length)];
  return out;
}

/** AR-8F3K-2M9Q — order confirmations. */
export function orderCode(): string {
  return `AR-${token(4)}-${token(4)}`;
}

/** RSV-8F3K2M — table reservations. */
export function reservationCode(): string {
  return `RSV-${token(6)}`;
}

/** 32-byte opaque token, URL-safe. Returned to the guest exactly once. */
export function cancelToken() {
  return randomBytes(32).toString("base64url");
}

/** Constant-time comparison of a presented token against a stored hash. */
export function tokenMatches(presented: string | undefined | null, storedHash: string | null) {
  if (!presented || !storedHash) return false;
  const digest = createHash("sha256").update(presented).digest("hex");
  const a = Buffer.from(digest, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
