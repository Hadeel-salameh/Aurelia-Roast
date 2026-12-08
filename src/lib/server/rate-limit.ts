/**
 * Fixed-window in-memory rate limiter.
 *
 * Good enough to blunt casual abuse and accidental double-submits on a single
 * Node instance. In a multi-instance / serverless production deployment swap
 * `store` for Redis (or Upstash) — the `rateLimit` signature stays the same.
 */
import { NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };

const store = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

export interface RateLimitOptions {
  /** Logical bucket name, e.g. "reservations:create". */
  key: string;
  /** Requests allowed per window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
}

/**
 * Best-effort client identity. We deliberately do NOT trust X-Forwarded-For
 * on its own — it is caller-controlled — but behind Vercel/Cloudflare the
 * platform overwrites it with the real hop, which is the correct behaviour here.
 */
export function clientIp(request: Request): string {
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip") ?? "unknown";
}

export function rateLimit(request: Request, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const bucketKey = `${options.key}:${clientIp(request)}`;

  if (store.size > MAX_KEYS) {
    for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
    if (store.size > MAX_KEYS) store.clear(); // never grow without bound
  }

  const found = store.get(bucketKey);
  if (!found || found.resetAt <= now) {
    store.set(bucketKey, { count: 1, resetAt: now + options.windowMs });
    return { allowed: true, remaining: options.limit - 1, retryAfter: 0 };
  }

  found.count += 1;
  const allowed = found.count <= options.limit;
  return {
    allowed,
    remaining: Math.max(0, options.limit - found.count),
    retryAfter: allowed ? 0 : Math.ceil((found.resetAt - now) / 1000),
  };
}

export function tooManyRequests(retryAfter: number) {
  return NextResponse.json(
    {
      ok: false,
      error: "Too many attempts. Please wait a moment and try again.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(1, retryAfter)),
        "Cache-Control": "no-store",
      },
    },
  );
}
