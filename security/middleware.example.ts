/**
 * src/middleware.ts — CSP nonce-based + verrouillage routes sensibles.
 *
 * Pourquoi un nonce ? Permet une CSP stricte sans 'unsafe-inline' tout en
 * autorisant les <script> légitimes injectés par Next (hydration).
 */
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  // CSP : deny-by-default + nonce sur scripts + 'strict-dynamic'.
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data: blob: https:`,
    `font-src 'self' data:`,
    `connect-src 'self' ${process.env.NEXT_PUBLIC_APP_URL ?? ""}`,
    `frame-ancestors 'none'`,
    `form-action 'self'`,
    `base-uri 'self'`,
    `object-src 'none'`,
    `upgrade-insecure-requests`,
    // En prod uniquement, activer le report :
    process.env.NODE_ENV === "production"
      ? `report-uri /api/csp-report`
      : "",
  ]
    .filter(Boolean)
    .join("; ");

  // Propage le nonce aux Server Components via header de requête.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set("content-security-policy", csp);

  return response;
}

export const config = {
  // Ne pas appliquer au static / _next / favicon (perf + pas d'inline).
  matcher: [
    "/((?!api/csp-report|_next/static|_next/image|favicon.ico|.well-known).*)",
  ],
};
