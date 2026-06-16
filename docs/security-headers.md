# En-têtes de sécurité — référence applicable

Objectif : durcir la réponse HTTP par défaut. Couvre OWASP A05 (Security
Misconfiguration) et limite XSS/clickjacking/MIME-sniffing.

| En-tête | Valeur recommandée | Pourquoi |
| --- | --- | --- |
| `Content-Security-Policy` | voir ci-dessous (nonce) | Réduit la surface XSS / injection de ressources |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Force HTTPS, anti-downgrade (uniquement en HTTPS) |
| `X-Content-Type-Options` | `nosniff` | Bloque le MIME-sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limite la fuite d'URL/PII via Referer |
| `X-Frame-Options` | `DENY` | Anti-clickjacking (legacy ; complété par CSP `frame-ancestors`) |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Désactive les API navigateur non utilisées |
| `Cross-Origin-Opener-Policy` | `same-origin` | Isolation de l'onglet (anti-XS-Leaks) |
| `Cross-Origin-Resource-Policy` | `same-origin` | Limite le chargement cross-origin des ressources |

> HSTS ne doit être envoyé **qu'en HTTPS**. Ne pas activer `preload` tant que tous
> les sous-domaines ne sont pas en HTTPS.

## Next.js — en-têtes statiques (`next.config.mjs`)

Convient aux en-têtes non dépendants d'un nonce.

```js
// next.config.mjs
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false, // ne pas divulguer "X-Powered-By: Next.js"
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
```

## CSP par requête avec nonce (`middleware.ts`)

Une CSP stricte basée sur un **nonce** est préférable à `unsafe-inline`.

```ts
// middleware.ts
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data:`,
    `font-src 'self'`,
    `connect-src 'self'`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `object-src 'none'`,
    `upgrade-insecure-requests`,
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  // Exclut les assets statiques pour ne pas pénaliser le cache.
  matcher: [{ source: "/((?!_next/static|_next/image|favicon.ico).*)" }],
};
```

## Vérification

- Tester avec [securityheaders.com](https://securityheaders.com) ou
  `curl -sI https://votre-domaine | grep -iE 'content-security|strict-transport|x-content|referrer'`.
- Déployer la CSP d'abord en `Content-Security-Policy-Report-Only` pour mesurer
  les violations avant l'enforcement.
