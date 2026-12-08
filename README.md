# AURELIA ROAST

**An artisanal small-batch roastery & specialty coffee house — full-stack, production-ready.**

Next.js 16 (App Router) · React 19 · Drizzle ORM · **Neon Serverless Postgres** · Vercel-ready

---

## What's inside

| Area | Detail |
| --- | --- |
| **Hero** | Full-bleed Pexels background video (*Los Muertos Crew*, ID `7487663`), **clean for exactly 3.0 s**, then a smooth reveal of the emblem, wordmark and CTAs over two still gilded rings. No cup, no floating beans, no orbiting motion. `Replay Intro` button restarts the 3 s clock. Canvas fallback **only** if the video fails. |
| **Centre-stage art** | Hand-built SVG espresso cup: lathe-shaded ceramic, rim + bounce lighting, glossy liquid with an **animated mirror-symmetric swirl** flattened into the cup's surface plane, surface droplets, steam wisps, gilded house band and wordmark. 16 studio-lit coffee beans drift **toward the viewer** (`translateZ` + scale + blur) across three parallax planes; the cup tilts with pointer movement on a rAF-damped rig. |
| **Our Story** | Architectural 50/50 split (`#F7F1E8` / `#23130A`) with a hairline gold seam. A shaded 3D coffee bean **cascades down the seam**, translating, swaying, rotating and freeing in lock-step with scroll, settling at the section end. |
| **Signature Menu** | 15 seeded items, filtered client-side by `All / Espresso Bar / Cold Brews / Artisanal Pastries`, tasting-note pills, instant add-to-cart with optimistic "Added" state. |
| **The Roastery** | 6 single-origin lots with origin, elevation, process, varietal, roast-level indicator bars and a **grind profile selector** (Whole Bean · Espresso · V60 Pour Over · French Press). Each grind is its own cart line. |
| **Reviews & Gallery** | Verified testimonials with 4.9/5 aggregate, plus a dense 9-tile atmosphere gallery drawn with inline SVG motifs (no image payload). |
| **Reservations** | Three flagship houses with addresses, hours, seating zones. Live availability (`GET /api/reservations?date=…`) greys out full slots; bookings persist and return an instant `RSV-XXXXXX` code. |
| **Cart & Checkout** | Slide-over drawer, `localStorage` persistence, per-line variants, quantity steppers, live subtotal/shipping/tax/total, pickup or courier fulfilment, validated checkout, **server-side re-pricing**, real `orders`/`order_items` rows, confirmation code + `/orders/[code]` receipt page + `/orders/lookup`. |
| **Newsletter** | Idempotent subscribe (`ON CONFLICT DO UPDATE`) into `newsletter_subscribers`. |
| **Nav** | Glassmorphic sticky bar that densifies on scroll, scroll-spy active links, live cart badge, mobile full-screen menu. |
| **A11y / perf** | Self-hosted variable fonts (no third-party font requests), `prefers-reduced-motion` support, focus-visible rings, ARIA on tabs/radios/drawer, zero hydration warnings, no console errors. |

---

## Architecture

```
src/
├── app/
│   ├── layout.tsx                 # fonts preload, metadata, CartProvider
│   ├── page.tsx                   # server component: fetches catalogue, composes sections
│   ├── globals.css                # imports styles/*
│   ├── styles/                    # base, nav, hero, scene, story, menu, roastery,
│   │                              # voices, locations, cart, confirm
│   ├── api/
│   │   ├── health/route.ts        # GET  deployment + DB smoke test
│   │   ├── catalog/route.ts       # GET  menu + beans + houses
│   │   ├── orders/route.ts        # POST create order · GET list by email
│   │   ├── orders/[code]/route.ts # GET  order by confirmation code
│   │   ├── reservations/route.ts  # POST book · GET availability
│   │   ├── reservations/[code]/  # GET  lookup · DELETE cancel
│   │   └── newsletter/route.ts    # POST subscribe (idempotent) · GET count
│   ├── orders/[code]/page.tsx     # server-rendered receipt
│   ├── orders/lookup/page.tsx     # tracker
│   ├── reservations/[code]/page.tsx
│   └── reservations/lookup/page.tsx
├── components/
│   ├── VideoHero.tsx  HeroCopy.tsx  HeroScene.tsx  CupScene.tsx
│   ├── CoffeeBean.tsx Emblem.tsx    StorySection.tsx
│   ├── MenuSection.tsx RoasterySection.tsx ReviewsSection.tsx
│   ├── LocationsSection.tsx Newsletter.tsx Footer.tsx Navbar.tsx
│   ├── RevealObserver.tsx OrderLookupForm.tsx ReservationLookupForm.tsx
│   └── cart/CartProvider.tsx  cart/CartDrawer.tsx
├── db/
│   ├── schema.ts                  # Drizzle table definitions
│   └── client.ts                 # Neon HTTP (prod) / pg pool (local) singleton
└── lib/
    ├── types.ts                   # shared DTOs, money + cart math
    ├── validation.ts              # zod schemas
    └── server/{catalog,http,codes}.ts
drizzle/0000_init.sql              # generated SQL migration
scripts/seed.ts                    # idempotent seed
vercel.json
.env.example
```

### Database schema (normalised)

| Table | Purpose |
| --- | --- |
| `menu_items` | Drinks & pastries — slug, category, price, tasting notes (`text[]`), badge, sort order |
| `roastery_beans` | Single origins — origin, region, producer, elevation, process, varietal, roast level/score, bag weight |
| `locations` | Flagship houses — address, hours (`jsonb`), seating zones (`text[]`) |
| `orders` | Customer, fulfilment, totals (`subtotal / shipping / tax / total` in cents), status, unique `confirmation_code` |
| `order_items` | FK → `orders` (cascade), product type/slug, variant, unit price snapshot, line total |
| `reservations` | House, date, time, guests, seating zone, unique `confirmation_code`, unique slot index per guest |
| `newsletter_subscribers` | Unique email, source, active flag |

Money is stored **in integer cents** end-to-end. The API re-prices every line from the
database on checkout, so a tampered client payload can never alter a price.

---

## Local development

```bash
# 1. install
npm install

# 2. environment
cp .env.example .env.local        # then edit DATABASE_URL

# 3a. with Docker Postgres (easiest)
docker run --name aurelia-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=aurelia \
  -p 5432:5432 -d postgres:17
#    DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/aurelia"

# 3b. or point straight at a Neon branch
#    DATABASE_URL="postgresql://USER:PW@ep-xxx-pooler.eu-central-1.aws.neon.tech/aurelia?sslmode=require"

# 4. schema + seed  (reads .env.local automatically — no shell exports needed)
npm run db:push        # or: npm run db:migrate  (applies drizzle/0000_init.sql)
npm run db:seed

# 5. run
npm run dev            # http://localhost:3000
```

`GET /api/health` should return `{"ok":true,"data":{"database":"connected", …}}`.

### Dashboard scripts

| Command | What it does |
| --- | --- |
| `npm run db:generate` | Regenerate SQL migrations from `src/db/schema.ts` |
| `npm run db:push` | Push schema directly (fast, dev) |
| `npm run db:migrate` | Apply committed SQL migrations (prod-safe) |
| `npm run db:seed` | Wipe + reseed menu, beans, houses |
| `npm run db:setup` | `db:push && db:seed` |
| `npm run typecheck` | `tsc --noEmit` |

### Verifying the Neon serverless driver locally

Production uses `@neondatabase/serverless` over HTTP; local dev uses a `pg` pool.
To exercise the *production* path against local Postgres:

```bash
node scripts/neon-http-proxy.mjs        # :8787, speaks the Neon SQL-over-HTTP protocol
npx tsx scripts/neon-http-selftest.ts   # raw + Drizzle + insert + cleanup

# output:
#   neon-http raw select → menu_items: 15
#   drizzle neon-http select → aurelia-signature-espresso, mayfair-flat-white, …
#   drizzle neon-http insert → [ { email: 'driver-test@aurelia.test' } ]
```

---

## Deploy to Vercel

> A copy-paste runbook (Neon project → migrations → env vars → smoke tests →
> domain hardening) lives in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).


### 1. Create the database

1. [console.neon.tech](https://console.neon.tech) → **New Project** (pick the region closest
   to your Vercel region — `iad1` in `vercel.json` ≈ `aws-us-east-1`).
2. Copy the **pooled** connection string:
   `postgresql://USER:PASSWORD@ep-xxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require`

### 2. Apply schema + seed to Neon

```bash
export DATABASE_URL="postgresql://…-pooler…neon.tech/neondb?sslmode=require"
npm run db:migrate      # or db:push
npm run db:seed
```

### 3. Deploy

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL production      # paste the pooled string
vercel env add NEXT_PUBLIC_SITE_URL production   # https://your-domain.com
vercel --prod
```

Or via the dashboard: **Add New → Project → Import Git repository**, then
**Settings → Environment Variables**:

| Key | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string (`…-pooler…?sslmode=require`) |
| `DATABASE_URL_UNPOOLED` | Neon direct string (only needed if you run migrations in CI) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` |
| `NEXT_PUBLIC_BRAND_EMAIL` | `hello@aureliaroast.com` |
| `NEXT_PUBLIC_BRAND_PHONE` | `+44 20 7946 0112` |

Framework preset: **Next.js** · Build command: `npm run build` · No output directory override.

### 4. Post-deploy smoke test

```bash
curl -s https://your-domain.com/api/health
curl -s -X POST https://your-domain.com/api/orders -H 'content-type: application/json' \
  -d '{"customerName":"Test Guest","customerEmail":"t@example.com","customerPhone":"+44 7700 900000",
       "fulfilment":"pickup","locationSlug":"mayfair-heritage-house",
       "items":[{"productType":"menu","slug":"mayfair-flat-white","quantity":1}]}'
```

---

## Notes & conventions

- **Connection pooling** — `src/db/client.ts` detects a `neon.tech` host and uses the HTTP
  driver (edge/serverless safe, no sockets to leak); anything else gets a cached `pg` pool.
  The instance lives on `globalThis` so dev HMR doesn't spawn pools.
- **No price trust** — `POST /api/orders` ignores client prices and re-resolves every slug.
- **Confirmation codes** — Crockford-ish alphabet (no `I/O/0/1`), retried on collision.
- **Reservation capacity** — `SLOT_CAPACITY` (4) per house × date × time × zone, enforced
  server-side with a unique index guarding duplicate guest bookings.
- **Video attribution** — `Video by Los Muertos Crew from Pexels`, credited in the footer.
- **Photography** — all menu dish photos (`public/img/menu/`) and review-gallery
  photographs (`public/img/gallery/`) are from **Pexels** under the
  [Pexels License](https://www.pexels.com/license/) (free for commercial use, no
  attribution required — credited here in good faith). They are downloaded and
  **self-hosted**, re-encoded at 900×600/720×540 with all EXIF/GPS data stripped, so the
  site makes **zero** third-party image requests.
- **Image credits:** menu — Pexels photo IDs `1233528, 302899, 2396220, 685527, 312418,
  1235706, 5946972, 851555, 4790062, 894695, 17581159, 30403209, 9443532, 33739660,
  3026804`; gallery — `11535484, 29833130, 34353697, 7175964, 1855214, 35518412, 1307698,
  1170659, 8971633`.
- Checkout is a **demo** flow: no card network is contacted; orders are written to Postgres
  and are retrievable at `/orders/[code]`.

---

© Aurelia Roast Ltd. Demo data, copy and branding created for this build.

---

## Verified in this build

| Check | Result |
| --- | --- |
| `npm run build` | ✅ compiles, 16 routes generated, zero type errors |
| Console / hydration warnings | ✅ none (emblem tick ring coordinates are rounded to avoid float drift) |
| `GET /api/health` | ✅ `{"status":"healthy","database":"connected"}` |
| `POST /api/orders` (delivery, menu + bean w/ V60 grind) | ✅ `AR-8F3K-2M9Q`-style code, server-re-priced, 3 `order_items` written |
| `GET /api/orders/[code]` | ✅ full receipt |
| `POST /api/reservations` | ✅ `RSV-XXXXXX`, slot capacity + duplicate-guest guards |
| `GET /api/reservations?date&location` | ✅ per-slot remaining availability |
| `POST /api/newsletter` | ✅ idempotent upsert |
| Neon HTTP driver (prod path) | ✅ exercised against local Postgres via `scripts/neon-http-proxy.mjs` |
| Cart → checkout → confirmation | ✅ end-to-end in a real browser (Playwright) |
| Reservation → confirmation | ✅ end-to-end in a real browser |
| Mobile 390×844 | ✅ no horizontal overflow, no console errors |
| **Security suite** (`scripts/security-check.mjs`) | ✅ **31/31** — headers, CORS/CSRF, validation, IDOR, rate limiting, query safety |
| `npm audit --omit=dev` | ✅ **0 vulnerabilities** |
| Production build (`next start`) | ✅ 18/18 browser checks, CSP active without `unsafe-eval` |

### Security

A full Application Security review — findings, fixes and the manual verification
checklist — lives in **[`docs/SECURITY.md`](docs/SECURITY.md)**.

Re-run the automated suite against any live instance:

```bash
BASE=http://localhost:3000 node scripts/security-check.mjs
```

Highlights: CSP/HSTS/X-Frame-Options/nosniff via `src/proxy.ts` (Next 16 renamed
`middleware.ts` → `proxy.ts`), same-origin enforcement on mutating API calls, per-IP rate
limiting, guest records protected by a hashed capability token (confirmation codes alone
return masked data), and no internal error detail in production responses.

### Local sanity commands

```bash
curl -s localhost:3000/api/health
curl -s localhost:3000/api/catalog | head -c 300
curl -s -X POST localhost:3000/api/newsletter -H 'content-type: application/json' \
  -d '{"email":"you@example.com"}'
```
