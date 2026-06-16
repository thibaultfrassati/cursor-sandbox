/**
 * En-têtes de sécurité HTTP centralisés (OWASP Secure Headers).
 *
 * La CSP est construite avec un *nonce* par requête (voir `middleware.ts`)
 * afin d'éviter `unsafe-inline` sur les scripts. En production on active aussi
 * `upgrade-insecure-requests` et le HSTS preload.
 */

export interface SecurityHeaderOptions {
  /** Nonce CSP unique par requête (base64). */
  nonce: string;
  /** true en production : durcit la CSP et active HSTS preload. */
  isProd: boolean;
}

/**
 * Content-Security-Policy stricte, basée sur un nonce.
 * `strict-dynamic` permet aux scripts noncés de charger leurs dépendances
 * sans avoir à lister chaque origine.
 */
export function buildContentSecurityPolicy({ nonce, isProd }: SecurityHeaderOptions): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "base-uri": ["'self'"],
    "object-src": ["'none'"],
    "frame-ancestors": ["'none'"], // anti-clickjacking
    "form-action": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"],
    "style-src": ["'self'", `'nonce-${nonce}'`],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'"],
  };

  if (isProd) {
    directives["upgrade-insecure-requests"] = [];
  }

  return Object.entries(directives)
    .map(([key, values]) => (values.length ? `${key} ${values.join(" ")}` : key))
    .join("; ");
}

/**
 * Ensemble des en-têtes de sécurité à appliquer à chaque réponse.
 */
export function securityHeaders(options: SecurityHeaderOptions): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Security-Policy": buildContentSecurityPolicy(options),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    // Désactive par défaut les API sensibles du navigateur.
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  };

  // HSTS uniquement en HTTPS/prod (sinon casse le dev en http).
  if (options.isProd) {
    headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains; preload";
  }

  return headers;
}
