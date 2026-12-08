/**
 * Local Neon-HTTP-protocol shim (dev only).
 *
 * The Neon serverless driver speaks SQL-over-HTTP: POST /sql with
 * { query, params } and expects { rows, fields, rowCount, command }.
 * This tiny server answers on a `*.neon.tech`-style URL so you can exercise
 * the *production* driver path against a local Postgres.
 *
 *   node scripts/neon-http-proxy.mjs        # :8787
 *   NEON_HTTP_ENDPOINT=http://127.0.0.1:8787/sql \
 *   DATABASE_URL=postgresql://user:pw@ep-local.neon.tech/aurelia npm run dev
 *
 * Note: the real Neon endpoint is HTTPS; for this shim the driver is pointed at
 * http:// via the `neonConfig.fetchEndpoint` override in src/db/client.ts.
 */
import http from "node:http";
import { Pool } from "pg";

const PORT = Number(process.env.NEON_PROXY_PORT ?? 8787);
const TARGET = process.env.NEON_PROXY_DB ?? "postgresql://postgres:postgres@127.0.0.1:5432/aurelia";

const pool = new Pool({ connectionString: TARGET, max: 5 });

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405).end();
    return;
  }

  let body = "";
  for await (const chunk of req) body += chunk;

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    res.writeHead(400, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "Invalid JSON" }));
    return;
  }

  const query = payload.query ?? payload;
  const params = payload.params ?? [];

  try {
    const result = await pool.query({ text: query, values: params });

    // The Neon driver asks for "array mode" + "raw text output"; mirror that so
    // the production code path is exercised faithfully.
    const arrayMode = String(req.headers["neon-array-mode"] ?? "false") === "true";
    const cols = (result.fields ?? []).map((f) => f.name);
    const asText = (v) => (v === null || v === undefined ? null : v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : String(v));
    const rows = arrayMode
      ? result.rows.map((row) => cols.map((c) => asText(row[c])))
      : result.rows.map((row) => Object.fromEntries(cols.map((c) => [c, asText(row[c])])));
    res.writeHead(200, {
      "content-type": "application/json",
      "neon-pg-sni": "proxy",
    });
    res.end(
      JSON.stringify({
        rows,
        fields: (result.fields ?? []).map((f) => ({
          name: f.name,
          dataTypeID: f.dataTypeID,
        })),
        rowCount: result.rowCount ?? rows.length,
        rowAsArray: false,
        command: result.command ?? "SELECT",
      }),
    );
  } catch (err) {
    res.writeHead(400, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: err?.message ?? "query failed",
        code: err?.code,
        severity: "ERROR",
      }),
    );
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[neon-http-proxy] listening on http://0.0.0.0:${PORT} → ${TARGET}`);
});
