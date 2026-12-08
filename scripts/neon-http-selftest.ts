import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

async function main() {
  neonConfig.fetchEndpoint = process.env.NEON_HTTP_ENDPOINT ?? "http://127.0.0.1:8787/sql";
  const sql = neon("postgresql://postgres:postgres@ep-local.neon.tech/aurelia");
  const [{ n }] = (await sql`select count(*)::int as n from menu_items`) as { n: number }[];
  console.log("neon-http raw select → menu_items:", n);

  const db = drizzle(sql, { schema });
  const rows = await db.select().from(schema.menuItems).limit(3);
  console.log("drizzle neon-http select →", rows.map((r) => r.slug).join(", "));

  const inserted = await db
    .insert(schema.newsletterSubscribers)
    .values({ email: "driver-test@aurelia.test", source: "neon-http-selftest" })
    .onConflictDoUpdate({
      target: schema.newsletterSubscribers.email,
      set: { isActive: true },
    })
    .returning({ email: schema.newsletterSubscribers.email });
  console.log("drizzle neon-http insert →", inserted);

  await db.delete(schema.newsletterSubscribers);
  console.log("cleanup ok");
  process.exit(0);
}
main().catch((e) => {
  console.error("FAILED", e);
  process.exit(1);
});
