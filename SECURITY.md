# Politique de sécurité — Security by Design (OWASP Top 10:2021)

Ce dépôt applique une posture **deny by default** : tout endpoint sensible exige
une autorisation explicite, les secrets ne vivent jamais en clair dans le repo,
et les dépendances/code sont scannés en continu (CodeQL, gitleaks, `npm audit`, SBOM).

## Signalement d'une vulnérabilité

- Ne pas ouvrir d'issue publique pour une faille.
- Utiliser **GitHub Security Advisories** (onglet *Security* → *Report a vulnerability*).
- Délai de réponse cible : accusé de réception sous 72 h.

---

## Checklist sécurité (OWASP Top 10:2021)

> Cochée = mécanisme outillé/documenté dans ce dépôt. Non cochée = à implémenter
> lorsque le code applicatif sera scaffoldé (voir snippets de référence plus bas).

### A01 — Broken Access Control
- [x] Modèle **deny by default** documenté (autorisation explicite par endpoint).
- [ ] RBAC centralisé + vérification d'autorisation côté serveur sur chaque route sensible.
- [ ] Contrôle d'accès au niveau objet (IDOR) : vérifier la propriété de la ressource.

### A02 — Cryptographic Failures
- [x] Secrets hors repo (`.gitignore`, `.env.example`, coffre en prod).
- [x] `AUTH_SECRET` fort requis (`openssl rand -base64 32`).
- [ ] TLS partout (`sslmode=require` pour la DB), cookies `Secure`/`HttpOnly`/`SameSite`.

### A03 — Injection
- [ ] Validation/sanitisation systématique des entrées via **Zod**.
- [ ] Requêtes paramétrées / ORM (jamais de concaténation SQL).
- [x] CSP stricte pour limiter le XSS (voir snippet headers).

### A04 — Insecure Design
- [x] Modélisation des menaces et moindre privilège (tokens, accès DB/cloud).
- [ ] Limitation de débit & anti-bruteforce sur l'auth (voir snippet rate limiting).

### A05 — Security Misconfiguration
- [x] En-têtes de sécurité (CSP, HSTS, X-Content-Type-Options, Referrer-Policy).
- [x] Pas de secrets par défaut ; `.env.example` sans valeur réelle.

### A06 — Vulnerable and Outdated Components
- [x] **Dependabot** (npm + GitHub Actions) hebdomadaire.
- [x] **`npm audit`** en CI (échec sur high/critical).
- [x] **SBOM** (CycloneDX) généré en CI.

### A07 — Identification and Authentication Failures
- [x] **Auth.js v5 / OIDC** comme socle d'authentification (snippet de référence).
- [ ] Sessions sécurisées (cookies durcis), rotation, expiration, anti-bruteforce.

### A08 — Software and Data Integrity Failures
- [x] Actions CI épinglées par version majeure + permissions minimales par job.
- [ ] Vérification d'intégrité des artefacts / dépendances (lockfile commité).

### A09 — Security Logging and Monitoring Failures
- [x] Règle : **logs sans PII/credentials** (masquage obligatoire).
- [ ] Journalisation des événements d'authz/échecs d'auth + alerting.

### A10 — Server-Side Request Forgery (SSRF)
- [ ] Allowlist des hôtes pour tout appel sortant déclenché par l'utilisateur.
- [ ] Blocage des plages IP internes/métadonnées cloud (169.254.169.254).

---

## Gestion des secrets

1. **Local** : copier `.env.example` → `.env` (ignoré par git) et remplir.
2. **CI/Prod** : injecter via un coffre (**Doppler**, **HashiCorp Vault**, ou le
   secret manager du cloud). Ne jamais déposer de `.env` réel sur un serveur.
3. **Rotation** : tout secret exposé est révoqué + tourné immédiatement.
4. **Moindre privilège** : un utilisateur DB applicatif dédié (jamais superadmin),
   des tokens à scopes minimaux.

---

## Snippets de référence (à intégrer au scaffolding Next.js / Auth.js v5)

### En-têtes de sécurité — `next.config.mjs`

```js
/** @type {import('next').NextConfig} */
const securityHeaders = [
  // CSP : durcir selon les domaines réellement utilisés.
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  poweredByHeader: false, // ne pas divulguer la stack
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
```

### Auth.js v5 / OIDC — `auth.ts`

```ts
import NextAuth from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 }, // 1 h
  providers: [
    {
      id: "oidc",
      name: "OIDC",
      type: "oidc",
      issuer: process.env.AUTH_OIDC_ISSUER!,
      clientId: process.env.AUTH_OIDC_CLIENT_ID!,
      clientSecret: process.env.AUTH_OIDC_CLIENT_SECRET!,
    },
  ],
  cookies: {
    sessionToken: {
      options: { httpOnly: true, sameSite: "lax", secure: true, path: "/" },
    },
  },
});
```

### Autorisation deny-by-default + RBAC — helper serveur

```ts
import { auth } from "@/auth";

type Role = "user" | "admin";

/** À appeler en tête de chaque handler/route sensible. Lève si non autorisé. */
export async function requireRole(required: Role) {
  const session = await auth();
  const role = session?.user?.role as Role | undefined;
  // Deny by default : pas de session ou rôle insuffisant => refus.
  if (!session || !role || (required === "admin" && role !== "admin")) {
    throw new Response("Forbidden", { status: 403 });
  }
  return session;
}
```

### Validation des entrées — Zod

```ts
import { z } from "zod";

export const CreateUserInput = z.object({
  email: z.string().email().max(254),
  displayName: z.string().min(1).max(80).trim(),
});

export function parseInput<T extends z.ZodTypeAny>(schema: T, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success) {
    // Ne pas renvoyer le détail brut aux clients non fiables.
    throw new Response("Invalid input", { status: 400 });
  }
  return result.data as z.infer<T>;
}
```

### Rate limiting / anti-bruteforce (Upstash Redis)

```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const authLimiter = new Ratelimit({
  redis: Redis.fromEnv(),
  // 5 tentatives / minute par identifiant (IP + login) pour freiner le bruteforce.
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  prefix: "rl:auth",
});

export async function assertNotRateLimited(key: string) {
  const { success } = await authLimiter.limit(key);
  if (!success) throw new Response("Too Many Requests", { status: 429 });
}
```

### Logs sans données sensibles

```ts
const REDACT = new Set(["password", "token", "secret", "authorization", "cookie"]);

export function safeLog(event: string, meta: Record<string, unknown> = {}) {
  const masked = Object.fromEntries(
    Object.entries(meta).map(([k, v]) => [k, REDACT.has(k.toLowerCase()) ? "***" : v]),
  );
  console.log(JSON.stringify({ level: "info", event, ...masked }));
}
```

> **Note CSRF** : Auth.js v5 protège les routes d'authentification via un token
> anti-CSRF intégré et des cookies `SameSite`. Pour les mutations applicatives,
> préférer des Server Actions (protection d'origine intégrée) ou un token CSRF
> par session sur les endpoints POST/PUT/DELETE.
