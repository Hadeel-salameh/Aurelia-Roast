# Deployment runbook — AURELIA ROAST on Vercel + Neon

Copy-paste checklist. Roughly 6 minutes end-to-end.

---

## 0. Prerequisites

```bash
node -v      # >= 20.9
npm -v
npm i -g vercel
```

---

## 1. Neon project

1. Open <https://console.neon.tech> → **New Project**.
2. Name it `aurelia-roast`. Pick the region that matches your Vercel region
   (`vercel.json` pins `iad1` → choose **AWS us-east-1** for lowest latency).
3. **Dashboard → Connect** → select branch `main`, database `neondb`, role `neondb_owner`.
4. Copy **two** strings:

   | Type | Looks like | Used by |
   | --- | --- | --- |
   | Pooled | `postgresql://USER:PW@ep-xxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require` | the app (`DATABASE_URL`) |
   | Direct | `postgresql://USER:PW@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require` | migrations only (`DATABASE_URL_UNPOOLED`) |

> The pooled host contains `-pooler`. Serverless functions should always use it.

---

## 2. Create the schema + seed

```bash
cd aurelia-roast

export DATABASE_URL="postgresql://…-pooler…neon.tech/neondb?sslmode=require"
export DATABASE_URL_UNPOOLED="postgresql://…neon.tech/neondb?sslmode=require"

npm run db:migrate     # applies drizzle/0000_init.sql (7 tables, indexes, FKs)
npm run db:seed        # 15 menu items · 6 single origins · 3 houses
```

Verify:

```bash
psql "$DATABASE_URL" -c "select count(*) from menu_items;"   # 15
psql "$DATABASE_URL" -c "select count(*) from roastery_beans;" # 6
```

> Prefer `drizzle-kit push` while iterating, `migrate` for anything shared.

---

## 3. Vercel project

### CLI

```bash
vercel link                       # create/link the project
vercel env add DATABASE_URL production
vercel env add DATABASE_URL_UNPOOLED production
vercel env add NEXT_PUBLIC_SITE_URL production      # https://aureliaroast.com
vercel env add NEXT_PUBLIC_BRAND_EMAIL production
vercel env add NEXT_PUBLIC_BRAND_PHONE production
vercel env add ALLOWED_ORIGINS production           # https://your-domain.com
vercel --prod
```

### Dashboard

**Add New → Project → Import Git Repository**, then
**Settings → Environment Variables** (Production + Preview):

| Key | Value | Required |
| --- | --- | --- |
| `DATABASE_URL` | pooled Neon string | ✅ |
| `DATABASE_URL_UNPOOLED` | direct Neon string | optional (CI migrations) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` | ✅ (canonicals, sitemap) |
| `NEXT_PUBLIC_BRAND_EMAIL` | `hello@aureliaroast.com` | optional |
| `NEXT_PUBLIC_BRAND_PHONE` | `+44 20 7946 0112` | optional |
| `ALLOWED_ORIGINS` | comma-separated extra origins for the JSON API | optional — recommended |

> **Security headers** (`CSP`, `HSTS`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`)
> are emitted by `src/proxy.ts`. HSTS only fires when `NODE_ENV=production`, which Vercel
> sets automatically. Verify after the first deploy:
> ```bash
> curl -sI https://your-domain.com | grep -iE 'content-security|strict-transport|x-frame'
> BASE=https://your-domain.com node scripts/security-check.mjs
> ```
> The rate limiter is per-instance; on serverless, back it with Redis for hard guarantees
> (see `docs/SECURITY.md` §5).

Framework preset **Next.js**, build command `npm run build`, output directory *(default)*.
No `vercel.json` edits required — it only adds cache + security headers.

---

## 4. Smoke tests

```bash
BASE=https://your-project.vercel.app

curl -s $BASE/api/health
# {"ok":true,"data":{"status":"healthy","database":"connected","latencyMs":31,
#  "deployTarget":"vercel", …}}

curl -s $BASE/api/catalog | jq '.data.menu | length'      # 15

curl -s -X POST $BASE/api/orders -H 'content-type: application/json' -d '{
  "customerName":"Smoke Test","customerEmail":"smoke@example.com",
  "customerPhone":"+44 7700 900000","fulfilment":"pickup",
  "locationSlug":"mayfair-heritage-house",
  "items":[{"productType":"menu","slug":"mayfair-flat-white","quantity":1}]}'
# → {"ok":true,"data":{"confirmationCode":"AR-XXXX-XXXX", …}}

curl -s -X POST $BASE/api/reservations -H 'content-type: application/json' -d '{
  "locationSlug":"mayfair-heritage-house","reservationDate":"'"$(date -d '+3 day' +%F)"'",
  "reservationTime":"18:30","guests":2,"seatingZone":"Heritage Salon",
  "guestName":"Smoke Test","guestPhone":"+44 7700 900000"}'
```

Then open `/orders/<code>`, `/orders/lookup`, `/reservations/lookup` and the cart
drawer in a browser.

---

## 5. Domain + hardening

1. **Vercel → Settings → Domains** → add apex + `www`, follow DNS instructions.
2. Neon: **Settings → IP Allow** — leave open (serverless IPs rotate) and rely on the
   connection string secret; rotate the role password if it ever leaks.
3. Enable **Vercel Analytics / Speed Insights** if desired (no code changes needed).
4. Optional: Neon **Branches** for previews — point Preview `DATABASE_URL` at a
   branch so preview deployments never write to production orders.

---

## 6. Operations

| Task | Command |
| --- | --- |
| New migration | `npm run db:generate` → commit `drizzle/*.sql` → `npm run db:migrate` |
| Re-seed catalogue | `npm run db:seed` ⚠️ truncates orders/reservations/subscribers too |
| Inspect orders | `psql "$DATABASE_URL" -c "select confirmation_code,status,total_cents from orders order by id desc limit 10;"` |
| Inspect bookings | `psql "$DATABASE_URL" -c "select confirmation_code,reservation_date,reservation_time,guests from reservations order by id desc limit 10;"` |
| Roll back a deploy | Vercel dashboard → Deployments → ⋯ → **Instant Rollback** |

### Backups
Neon keeps point-in-time restore (default 7 days on the free plan). For orders you
want forever, schedule `pg_dump` from a Neon **direct** (non-pooled) connection.
