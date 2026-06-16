// middleware.ts — Next.js Edge middleware.
// Responsibilities:
//   1. Inject per-request CSP nonce + all security headers.
//   2. Enforce deny-by-default authorisation on sensitive routes.
//   3. Apply IP-based rate limiting on auth endpoints (anti-bruteforce).

import { NextResponse, type NextRequest } from "next/server";
import { applySecurityHeaders, generateNonce } from "./security/headers";
import { authzCheck } from "./security/authz";
import { rateLimit } from "./security/rate-limit";

const SENSITIVE_PREFIXES = ["/api/", "/admin", "/account"];
const AUTH_PATHS = ["/api/auth/callback/credentials", "/api/auth/signin"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const nonce = generateNonce();

  // 1. Anti-bruteforce on auth endpoints (IP + path bucket).
  if (AUTH_PATHS.some((p) => pathname.startsWith(p))) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const { success, retryAfter } = await rateLimit(`auth:${ip}`, { max: 5, windowSec: 60 });
    if (!success) {
      return new NextResponse("Too Many Requests", {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      });
    }
  }

  // 2. Deny-by-default on sensitive prefixes.
  if (SENSITIVE_PREFIXES.some((p) => pathname.startsWith(p))) {
    const decision = await authzCheck(req);
    if (!decision.allow) {
      return new NextResponse(decision.reason ?? "Unauthorized", { status: decision.status });
    }
  }

  // 3. Forward nonce to the app via request header (read it in layout.tsx).
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-csp-nonce", nonce);

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  return applySecurityHeaders(res, nonce);
}

export const config = {
  matcher: [
    // Skip Next internals and static assets, run on everything else.
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
