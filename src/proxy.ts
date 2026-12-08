import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 replaced `middleware.ts` with `proxy.ts`.
 * Runs on the Edge runtime for every request except static assets.
 *
 * Responsibilities:
 *  1. Security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, …)
 *  2. A strict CORS allowlist for the JSON API — no wildcard origins.
 *  3. Same-origin enforcement for state-changing requests (CSRF defence-in-depth).
 */

const PROD = process.env.NODE_ENV === "production";

/** Comma-separated list, e.g. "https://aurelia.ae,https://www.aurelia.ae". */
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

function siteOrigin(request: NextRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) {
    try {
      return new URL(envUrl).origin;
    } catch {
      /* fall through to the request origin */
    }
  }
  return request.nextUrl.origin;
}

function buildCsp(request: NextRequest, nonce: string): string {
  const self = siteOrigin(request);
  // The hero video is licensed from Pexels and streamed from their CDN.
  const mediaSrc = ["'self'", "blob:", "https://videos.pexels.com"];
  const imgSrc = ["'self'", "data:", "blob:", "https://images.pexels.com"];

  const directives = [
    "default-src 'self'",
    // `nonce` + `strict-dynamic`: inline bootstrap scripts are allowed only when
    // they carry this request's nonce. No 'unsafe-inline' for scripts.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${PROD ? "" : " 'unsafe-eval'"}`,
    // React/Next emit style attributes; inline *styles* are far lower risk than
    // inline script, so this is the one pragmatic relaxation.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `img-src ${imgSrc.join(" ")}`,
    `media-src ${mediaSrc.join(" ")}`,
    "connect-src 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    PROD ? "upgrade-insecure-requests" : "",
    self ? "" : "",
  ].filter(Boolean);

  return directives.join("; ");
}

function securityHeaders(response: NextResponse, request: NextRequest, nonce: string) {
  const headers = response.headers;
  headers.set("Content-Security-Policy", buildCsp(request, nonce));
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  headers.set("X-DNS-Prefetch-Control", "off");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");
  if (PROD) {
    headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  // Never let a CDN cache a personalised API response.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    headers.set("Cache-Control", "no-store, max-age=0");
  }
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function proxy(request: NextRequest) {
  const { pathname, origin } = request.nextUrl;
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const isApi = pathname.startsWith("/api/");

  /* ---------------------------------------------- CORS + CSRF ------------ */
  if (isApi) {
    const requestOrigin = request.headers.get("origin");
    const allowList = [...ALLOWED_ORIGINS, siteOrigin(request)];

    // Preflight
    if (request.method === "OPTIONS") {
      const preflight = new NextResponse(null, { status: 204 });
      if (requestOrigin && allowList.includes(requestOrigin)) {
        preflight.headers.set("Access-Control-Allow-Origin", requestOrigin);
        preflight.headers.set("Access-Control-Allow-Credentials", "true");
        preflight.headers.set("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
        preflight.headers.set("Access-Control-Allow-Headers", "Content-Type, X-Booking-Token");
        preflight.headers.set("Access-Control-Max-Age", "600");
        preflight.headers.set("Vary", "Origin");
      }
      securityHeaders(preflight, request, nonce);
      return preflight;
    }

    // Mutating calls must come from an allowed origin. `Sec-Fetch-Site` is set by
    // the browser and cannot be forged by page script; the Origin header is the
    // fallback for older clients. Both are checked when present.
    if (!SAFE_METHODS.has(request.method)) {
      const fetchSite = request.headers.get("sec-fetch-site");
      const sameOrigin =
        (fetchSite === "same-origin" || fetchSite === "none") ||
        (requestOrigin !== null && allowList.includes(requestOrigin)) ||
        (requestOrigin === null && !fetchSite); // non-browser client (curl, server)

      if (!sameOrigin) {
        const blocked = NextResponse.json(
          { ok: false, error: "Cross-origin request blocked." },
          { status: 403 },
        );
        securityHeaders(blocked, request, nonce);
        return blocked;
      }
    }

    const response = NextResponse.next();
    if (requestOrigin && allowList.includes(requestOrigin)) {
      response.headers.set("Access-Control-Allow-Origin", requestOrigin);
      response.headers.set("Access-Control-Allow-Credentials", "true");
      response.headers.append("Vary", "Origin");
    }
    securityHeaders(response, request, nonce);
    return response;
  }

  /* ---------------------------------------------- documents ------------- */
  const response = NextResponse.next();
  securityHeaders(response, request, nonce);
  // Expose the nonce so Next can stamp it onto its bootstrap scripts.
  response.headers.set("x-csp-nonce", nonce);
  return response;
}

export const config = {
  matcher: [
    /*
     * Everything except Next internals and static files.
     */
    "/((?!_next/static|_next/image|favicon.ico|img/|fonts/|.*\\.(?:svg|png|jpg|jpeg|webp|avif|ico|woff2?|txt|xml)$).*)",
  ],
};
