import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzleNode } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { neon, neonConfig } from "@neondatabase/serverless";
import { Pool } from "pg";

import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

/**
 * A single shared type for both drivers. The Neon HTTP driver and the node-postgres
 * driver expose the same Drizzle query-builder surface for the queries used here, so
 * we normalise on the node-postgres type and cast the Neon instance.
 */
type DbGlobal = {
  db?: Database;
  pool?: Pool;
};

const globalForDb = globalThis as unknown as { __aureliaDb?: DbGlobal };

function connectionString(): string {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and add your Neon connection string.",
    );
  }
  return url;
}

function isNeonServerless(url: string): boolean {
  return /neon\.tech|neon\.build|neon\.aws/i.test(url);
}

/**
 * Returns a singleton Drizzle client.
 *
 * • Neon (production / Vercel) → `@neondatabase/serverless` HTTP driver, edge & serverless safe.
 * • Anything else (local Docker, self-hosted Postgres, CI) → `pg` connection pool.
 *
 * The instance is cached on `globalThis` so Next.js dev HMR does not leak pools.
 */
export function getDb(): Database {
  const cached = globalForDb.__aureliaDb;
  if (cached?.db) return cached.db;

  const url = connectionString();
  let db: Database;

  // Optional escape hatch for local/simulated endpoints (e.g. scripts/neon-http-proxy.mjs).
  // Real Neon endpoints always use their own HTTPS host.
  if (process.env.NEON_HTTP_ENDPOINT) {
    neonConfig.fetchEndpoint = process.env.NEON_HTTP_ENDPOINT;
    neonConfig.useSecureWebSocket = false;
  }

  if (isNeonServerless(url)) {
    const sql = neon(url);
    db = drizzleNeon(sql, { schema }) as unknown as Database;
  } else {
    const pool =
      cached?.pool ??
      new Pool({
        connectionString: url,
        max: 5,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 10_000,
        ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: false } : undefined,
      });
    db = drizzleNode(pool, { schema });
    globalForDb.__aureliaDb = { ...cached, pool };
  }

  globalForDb.__aureliaDb = { ...globalForDb.__aureliaDb, db };
  return db;
}

export { schema };
