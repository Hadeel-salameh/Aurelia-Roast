import { eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { handleError, ok, readJson } from "@/lib/server/http";
import { newsletterSchema } from "@/lib/validation";
import { rateLimit, tooManyRequests } from "@/lib/server/rate-limit";

export const dynamic = "force-dynamic";

/** POST /api/newsletter — idempotent subscribe (re-activates lapsed subscribers). */
export async function POST(request: Request) {
  try {
    const limit = rateLimit(request, { key: "newsletter", limit: 5, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const body = await readJson(request);
    const input = newsletterSchema.parse(body);

    const db = getDb();
    const rows = await db
      .insert(schema.newsletterSubscribers)
      .values({ email: input.email, source: input.source ?? "footer" })
      .onConflictDoUpdate({
        target: schema.newsletterSubscribers.email,
        set: { isActive: true, source: input.source ?? "footer" },
      })
      .returning({ email: schema.newsletterSubscribers.email });

    return ok({ email: rows[0]?.email ?? input.email, subscribed: true }, 201);
  } catch (err) {
    return handleError(err);
  }
}

/** GET /api/newsletter — subscriber count only (never exposes addresses). */
export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select({ email: schema.newsletterSubscribers.email })
      .from(schema.newsletterSubscribers)
      .where(eq(schema.newsletterSubscribers.isActive, true));
    return ok({ activeSubscribers: rows.length });
  } catch (err) {
    return handleError(err);
  }
}
