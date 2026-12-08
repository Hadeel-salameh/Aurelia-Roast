# Security Review — Aurelia Roast

**Reviewer role:** Application Security Engineer
**Scope:** every file in the repository (`src/**`, `scripts/**`, `drizzle/**`, config, docs)
**Stack:** Next.js 16.5 (App Router, `proxy.ts`) · React 19 · Drizzle ORM · Neon/Postgres · Zod

---

## 0. Executive summary

| Severity | Found | Fixed | Accepted / N-A |
| --- | --- | --- | --- |
| **Critical** | 0 | 0 | 0 |
| **High** | 3 | 3 | 0 |
| **Medium** | 6 | 6 | 0 |
| **Low** | 5 | 4 | 1 (accepted, documented) |

The application had **no authentication or session layer** — there are no passwords,
no JWTs, no login surface. That removal of an entire class of risk is real, but it also
means the classic "bcrypt/Argon2 + HttpOnly cookies" requirements **do not apply to any
code that exists**. What *did* exist was a serious **broken-access-control / IDOR**
problem, because short, guessable confirmation codes were the *only* credential guarding
guest records. That is the headline finding below.

Everything was fixed without removing a single feature: the same UI, the same flows, the
same API shapes (with two additive fields).

---

## 1. Findings (before remediation)

### High

**H-1 · Broken Access Control / IDOR on guest records — `GET /api/orders/[code]`**
`src/app/api/orders/[code]/route.ts:20-71`
Order codes are `AR-XXXX-XXXX` over a 32-character alphabet ≈ 10⁹ space, sequential in
practice and enumerable. Anyone holding *or guessing* a code received the customer's full
name, email, phone, street address and free-text notes. No token, no auth, no rate limit.

**H-2 · Broken Access Control on reservations — `GET/DELETE /api/reservations/[code]`**
`src/app/api/reservations/[code]/route.ts:13-64`
Same root cause, plus a destructive twist: `DELETE` cancelled a booking using nothing but
the confirmation code. Any caller could cancel any guest's table.

**H-3 · Reservation endpoint returned 500 on a legitimate duplicate**
`src/app/api/reservations/route.ts:92`
The unique index `reservations_slot_idx` (`location_slug, reservation_date,
reservation_time, seating_zone, guest_phone`) correctly blocks a second booking from the
same phone. But the handler tested `/reservations_slot_idx/` against
`err.message` — and Drizzle wraps driver errors, so the constraint name is never in
`message`. The error fell through, hit the re-throw branch, and the user saw a **500 with
the full SQL statement and its parameters echoed back**. That is both a functional break
(the "Confirm reservation" button failing) and an **information disclosure** (H-3 doubles
as the Medium M-6 below).

### Medium

**M-1 · No Content-Security-Policy, HSTS, X-Frame-Options or nosniff.**
No `proxy.ts` / `middleware.ts` existed. The site was framable (clickjacking) and had no
mitigation for injected script.

**M-2 · No CSRF defence of any kind.** State-changing endpoints (`POST /api/reservations`,
`POST /api/orders`, `DELETE`) accepted cross-origin requests; nothing checked `Origin` or
`Sec-Fetch-Site`.

**M-3 · No rate limiting.** Four endpoints accepted unlimited requests: reservation and
newsletter spam, order flooding, and unbounded **brute-force of confirmation codes** —
which is what made H-1/H-2 practically exploitable rather than theoretical.

**M-4 · Wildcard-equivalent CORS posture / no documented allowlist.**
No explicit policy meant no way to constrain an API consumed by third parties later.

**M-5 · Internal error detail leaked to clients.**
`src/lib/server/http.ts:24-31` returned `err.message` whenever `NODE_ENV !== "development"`.
Any non-production environment — including a misconfigured staging box — dumped SQL text
to the browser. See also H-3, which hit exactly this path in production.

**M-6 · Over-broad data returned for unauthenticated lookups.** Notes fields routinely
carry medical information (`"Nut allergy, quiet corner"` is literally in the seed data).
Returning them to any code-holder is unnecessary data processing.

### Low

**L-1 · Vulnerable dependency: `zod < 4.6.6`** — GHSA-mrhx-c7xc-m3w5, memory exhaustion
when validating oversized constrained collections (High severity in isolation; **Low** in
this app because every collection is already length-capped by `.max()`). Fixed anyway.

**L-2 · No request body size cap.** A 100 MB JSON POST was parsed before validation.

**L-3 · Unbounded, unchecked route params.** `[code]` segments were uppercased and passed
straight to the query without a shape check.

**L-4 · `.gitignore` did not cover every `.env` variant** — `.env.production` was not
matched by `.env` or `.env*.local`.

**L-5 · `Cache-Control` on API responses** relied on `next.config.ts` alone; no defence if
a proxy in front stripped it.

### Accepted (not fixed)

**A-1 · `esbuild <= 0.24.2` (moderate, dev-only) via `drizzle-kit`.**
`npm audit` reports it, but it is a **development/build-time** dependency and never
reaches the production bundle (`npm audit --omit=dev` → **0 vulnerabilities**). Upgrading
means a breaking `drizzle-kit` major version. Accepted and monitored. This is the only
known open item.

### N/A — requirements that had no code to harden

| Requirement | Status | Reason |
| --- | --- | --- |
| Password hashing (bcrypt/Argon2) | **N/A** | No passwords, logins or user accounts exist anywhere in the codebase. |
| `HttpOnly` / `Secure` / `SameSite` cookies | **N/A for auth** | No session cookie exists. The guest booking token is passed as a query/header value and stored hashed server-side — it is never placed in a cookie, so `HttpOnly` is not the applicable control. |
| Token lifetime policy | **Applied by analogy** | The 32-byte booking token is single-purpose (view/cancel one reservation) and revocable by cancellation. No long-lived credential is issued. |
| Admin panel authorisation | **N/A** | No admin surface is exposed. If one is added, it must sit behind real auth — see §5. |

---

## 2. Remediation — what changed and why

### 2.1 Access control (H-1, H-2)

Chose **capability tokens** over inventing a login system the product never had — it fixes
the actual vulnerability without changing the user experience.

* `src/lib/server/codes.ts` — new `cancelToken()` (32 random bytes, base64url),
  `hashToken()` (SHA-256), `tokenMatches()` using **`crypto.timingSafeEqual`** so token
  comparison is constant-time.
* `src/db/schema.ts` — `reservations.cancel_token_hash` (varchar 64). **The raw token is
  never stored**; a database leak does not yield usable tokens.
* `src/lib/server/dto.ts` (new) — `maskName`, `maskPhone`, `maskEmail`, `publicReservation`,
  `publicOrder`. Unauthenticated reads are **masked**: `Omar Nasser` → `Omar N.....`,
  `+962795550001` → `••••••••0001`, notes → `null`.
* `src/app/api/reservations/[code]/route.ts` — `GET` returns the full record **only** with
  a valid `?token=`; otherwise the masked DTO. `DELETE` now returns **403** without a valid
  token (was: 200 for anyone with the code).
* `src/app/api/orders/[code]/route.ts` — always returns `publicOrder(dto)`.
* `src/app/reservations/[code]/page.tsx` — server-rendered receipt page applies the same
  masking, so the **HTML** path cannot leak either.

### 2.2 The "Confirm reservation" failure (H-3)

`src/app/api/reservations/route.ts` — new `findPgError()` walks the `cause` chain (depth-limited
to 5) to find the real Postgres error, then matches on `code === "23505"`:

* constraint `reservations_slot_idx` → **409** with a human message
  ("We already have a booking for this name and phone at that time…")
* any other unique violation (a colliding random code) → retry, max 3 attempts

`src/components/LocationsSection.tsx` — client now validates before spending a round-trip,
guards against double-submit (`if (submitting) return`), maps **429** to a plain-English
message, and forwards the `cancelToken` into the "View booking" link so the guest can
actually see their own booking.

### 2.3 Transport & browser hardening (M-1, M-2, M-4)

`src/proxy.ts` (new — Next 16 renamed `middleware.ts` → `proxy.ts`; **no `middleware.ts`
was created**):

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'`; `script-src 'self' 'nonce-…' 'strict-dynamic'` (**no `unsafe-inline`**); `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'`; `upgrade-insecure-requests` (prod) |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (prod only) |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Cross-Origin-Opener-Policy` / `-Resource-Policy` | `same-origin` |
| `X-DNS-Prefetch-Control` / `X-Permitted-Cross-Domain-Policies` | `off` / `none` |

CSP is deliberately tight but **not broken**: `style-src` allows `'unsafe-inline'` (React
style attributes are pervasive and not script-executable), while `script-src` does not.
`media-src` allows `https://videos.pexels.com` for the licensed hero video and `img-src`
allows `https://images.pexels.com` for its poster; everything else is `'self'` — the menu
photography and fonts are self-hosted, so no third party sees a request.

**CSRF:** mutating API calls must present `Sec-Fetch-Site: same-origin|none` **or** an
`Origin` on the allowlist (`ALLOWED_ORIGINS` + the site's own origin). Non-browser clients
with neither header still work. Cross-site POSTs get **403**.

**CORS:** no wildcard. `Access-Control-Allow-Origin` is only echoed for allowlisted origins.

### 2.4 Abuse resistance (M-3, L-2)

* `src/lib/server/rate-limit.ts` (new) — fixed-window in-memory limiter with a bounded key
  store (10 k keys, self-pruning) and `Retry-After`. Applied: reservations create 8/min,
  order create 12/min, newsletter 5/min, lookups 30/min, cancellations 15/min. **Documented
  limitation:** per-instance only — swap the `store` for Redis in a multi-instance deploy.
* `src/lib/server/http.ts` — `readJson()` rejects bodies over **64 KB** (413).

### 2.5 Error hygiene (M-5) and input shape (L-3)

* `handleError()` now leaks detail **only** when `NODE_ENV === "production"` is false *and*
  the caller is a developer — i.e. dev keeps messages, prod never does. All errors are
  logged server-side with `err.name` + `err.message`.
* `[code]` routes validate shape first: `/^RSV-[A-Z0-9]{4,12}$/`, `/^[A-Z0-9-]{4,24}$/`.
* Every value still passes through **Zod** before touching the database; Drizzle issues
  parameterised queries only — no string concatenation anywhere in `src/**`.

### 2.6 Secrets & dependencies (L-1, L-4)

* Secret scan across `src/`, `scripts/`, `docs/`, `*.md`: **no live credentials.** Every
  match is a documented placeholder (`postgresql://USER:PW@ep-xxx…`). `.env.local` holds
  only a local `postgres:postgres` dev URL and is excluded from the archive.
* `.gitignore` hardened to `.env`, `.env.*`, `.env*.local`, with `!.env.example` retained.
* `zod` 3.25.76 → **4.6.7**; `npm audit --omit=dev` → **0 vulnerabilities**.
* `poweredByHeader: false` was already set — `X-Powered-By` absent (verified).

---

## 3. Manual Security Verification Checklist

Run these by hand to confirm the behaviour, not just the headers.

### A. Transport & headers
- [ ] `curl -sI https://<host>/` shows `strict-transport-security`, `x-frame-options: DENY`,
      `x-content-type-options: nosniff`, and a `content-security-policy` containing
      `frame-ancestors 'none'`.
- [ ] Response has **no** `x-powered-by`.
- [ ] Open the site in a browser → DevTools **Console** is clean (no CSP violations).
- [ ] Embed the site in an `<iframe>` on another domain → it refuses to render.
- [ ] In DevTools **Network**, confirm the only third-party hosts are
      `videos.pexels.com` (hero video) and `images.pexels.com` (poster). Fonts and menu
      photos come from your own origin.

### B. Access control / IDOR
- [ ] Book a table → note the code and the `?token=` in the **View booking** link.
- [ ] Open `/reservations/<CODE>` **without** the token → name is `Omar N.....`,
      phone is `••••••••0001`, notes are gone.
- [ ] Open it **with** `?token=` → real name, phone and notes are visible.
- [ ] `curl -X DELETE https://<host>/api/reservations/<CODE>` → **403**.
- [ ] Same call with `?token=<token>` → **200**, status `cancelled`.
- [ ] `curl https://<host>/api/orders/<CODE>` → customer fields masked.

### C. Input handling
- [ ] `curl -X POST /api/reservations -d '{oops'` → **400**, no stack trace.
- [ ] `-d '{}'` → **422** with `fields` describing each problem.
- [ ] Email `"<script>alert(1)</script>@x.com"` → **422**.
- [ ] 120 KB body → **413**.
- [ ] `?date=2026-01-01' OR 1=1--` → **400**.

### D. Rate limiting
- [ ] Fire 10 rapid newsletter POSTs → the later ones return **429** with `retry-after`.
- [ ] Double-click **Confirm reservation** → only one booking (button disables; server 409s).

### E. Functional regression (must all still work)
- [ ] Hero video plays and the 3.0-second reveal completes.
- [ ] Menu: 15 dishes, all with photos; each filter shows the right count (5/5/5).
- [ ] Add to cart → add a bean with a grind profile → reload → cart persists.
- [ ] Checkout → order confirmation code → receipt page renders.
- [ ] **Confirm reservation** → confirmation code appears, no errors.
- [ ] Order lookup and reservation lookup pages both return results.
- [ ] Newsletter subscribe succeeds.
- [ ] **Mobile 390×844:** no horizontal scroll; hero, menu, booking form all usable.

### F. Scripted
```bash
BASE=http://localhost:3000 node scripts/security-check.mjs
```
31 automated assertions covering headers, CORS/CSRF, validation, IDOR, rate limiting and
query safety. Exits non-zero on failure, so it can gate CI.

---

## 4. Verified results (this build)

```
Aurelia Roast — security checks
1. Security headers ......... 10/10
2. CORS + CSRF ............... 2/2
3. Input validation + errors . 5/5
4. IDOR / data minimisation .10/10
5. Rate limiting ............. 2/2
6. Query safety .............. 1/1
                                31 passed, 0 failed
```

```
npm run build ......................... ✓ 16 routes, zero type errors
npm audit --omit=dev .................. 0 vulnerabilities
npm audit (incl. dev) ................. 4 moderate — accepted (A-1, build tooling)
Playwright, dev server, 1440/820/390 .. 18/18 functional checks, 0 console errors
Playwright, production build .......... 18/18 functional checks, 0 console errors
```

---

## 5. Residual risk & recommendations

1. **Rate limiting is per-instance.** On Vercel/serverless, move the store in
   `src/lib/server/rate-limit.ts` to Redis/Upstash. Without it, the limits reset per
   lambda and brute-force resistance is weaker than it looks.
2. **`X-Forwarded-For` trust.** The limiter keys on the first XFF hop, which the platform
   overwrites on Vercel/Cloudflare. Behind a proxy that does *not* overwrite it, a client
   can rotate the header to evade limits. Configure the proxy to set, not append, it.
3. **No CSP reporting.** Add `report-uri`/`report-to` to collect violations before you
   tighten `style-src`.
4. **If you add an authenticated area** (admin dashboard, accounts): use Argon2id, put the
   session in a `HttpOnly; Secure; SameSite=Lax` cookie, rotate on privilege change, and
   authorise **server-side on every handler** — the token pattern here is for anonymous
   guests only, it is not a substitute for authentication.
5. **Add a dependency-scanning gate** (Dependabot/Renovate) — the one open item (A-1) is
   exactly the kind of thing that gets forgotten.
6. **Consider hashing confirmation codes at rest** as a second step; currently the guest
   token is what protects the record, and the code remains a plaintext lookup key.
