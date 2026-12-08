import { sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { fail, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/health — deployment smoke test (Vercel + Neon connectivity). */
export async function GET() {
  try {
    const db = getDb();
    const started = Date.now();
    await db.execute(sql`select 1`);
    return ok({
      status: "healthy",
      database: "connected",
      latencyMs: Date.now() - started,
      deployTarget: process.env.VERCEL ? "vercel" : "node",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return fail(
      err instanceof Error ? err.message : "Database unreachable",
      503,
    );
  }
}
