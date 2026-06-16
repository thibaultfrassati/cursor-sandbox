import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware sécurité : applique les en-têtes de défense en profondeur sur
 * chaque réponse, avec une CSP stricte basée sur un nonce par requête.
 *
 * OWASP A05 (Security Misconfiguration) — deny by default côté navigateur.
 */
export function middleware(request: NextRequest) {
  // Nonce cryptographique unique par requête (autorise nos scripts inline).
  const nonce = btoa(crypto.randomUUID());

  const isProd = process.env.NODE_ENV === "production";

  // CSP stricte. 'strict-dynamic' permet aux scripts noncés de charger leurs
  // dépendances sans whitelister des domaines. Pas de 'unsafe-inline' en prod.
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isProd ? "" : "'unsafe-eval'"}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data: https:`,
    `font-src 'self'`,
    `connect-src 'self'`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
    `upgrade-insecure-requests`,
  ]
    .filter(Boolean)
    .join("; ");

  // Propage le nonce vers le rendu (à lire côté layout/script).
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("X-DNS-Prefetch-Control", "off");

  // HSTS uniquement en prod (HTTPS) pour éviter de casser le dev local.
  if (isProd) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }

  return response;
}

export const config = {
  // S'applique à tout sauf assets statiques et fichiers Next internes.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
