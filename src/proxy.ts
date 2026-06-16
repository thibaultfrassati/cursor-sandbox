import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { isProd } from "@/lib/env";

/**
 * Edge proxy (formerly "middleware"): applies a per-request CSP with a fresh
 * nonce and enforces deny-by-default authentication on protected route prefixes.
 */

/** Route prefixes that require an authenticated session. */
const PROTECTED_PREFIXES = ["/dashboard", "/account", "/api/secure"];

function buildCsp(nonce: string): string {
  // `strict-dynamic` lets trusted (nonce'd) scripts load their dependencies
  // without an explicit host allow-list. `'unsafe-inline'` is kept only as a
  // fallback that modern browsers ignore when a nonce is present.
  const directives = [
    `default-src 'self'`,
    `base-uri 'self'`,
    `object-src 'none'`,
    `frame-ancestors 'none'`,
    `form-action 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isProd ? "" : "'unsafe-eval'"}`.trim(),
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data: blob:`,
    `font-src 'self'`,
    `connect-src 'self'`,
    `frame-src 'none'`,
    `worker-src 'self' blob:`,
    `manifest-src 'self'`,
    isProd ? `upgrade-insecure-requests` : "",
  ].filter(Boolean);

  return directives.join("; ");
}

export default auth((req) => {
  const nonce = crypto.randomUUID().replace(/-/g, "");
  const csp = buildCsp(nonce);

  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  // Deny by default: unauthenticated access to protected routes is rejected.
  if (isProtected && !req.auth) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "Content-Security-Policy": csp } },
      );
    }
    const signInUrl = new URL("/api/auth/signin", req.nextUrl.origin);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Forward the nonce to the app via a request header so Server Components and
  // the document can attach it to inline <script>/<style> tags.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);

  const res = NextResponse.next({ request: { headers: requestHeaders } });
  res.headers.set("Content-Security-Policy", csp);
  return res;
});

export const config = {
  // Run on all routes except Next internals and static files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
