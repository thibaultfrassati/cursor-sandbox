# OWASP Top 10:2021 — Correctifs prêts à appliquer

Référence d'implémentation pour une stack **Next.js (App Router) + Auth.js v5 / OIDC + Zod**.
Tout snippet est conçu *deny by default* et au *moindre privilège*.

---

## A01 — Broken Access Control

**RBAC, deny by default.** Aucun accès sans rôle explicitement autorisé.

```ts
// lib/authz.ts
import { auth } from "@/auth";

export type Role = "user" | "admin";

/** Renvoie la session ou lève — deny by default. */
export async function requireRole(...allowed: Role[]) {
  const session = await auth();
  const role = session?.user?.role as Role | undefined;
  if (!session?.user || !role || !allowed.includes(role)) {
    throw new Response("Forbidden", { status: 403 });
  }
  return session;
}
```

```ts
// app/api/admin/route.ts — endpoint sensible
import { requireRole } from "@/lib/authz";

export async function GET() {
  await requireRole("admin"); // bloque tout le reste
  // ... logique réservée admin
  return Response.json({ ok: true });
}
```

- [x] Vérification d'autorisation **côté serveur** (jamais uniquement l'UI).
- [x] Contrôle d'objet (l'utilisateur ne peut accéder qu'à **ses** ressources — IDOR).

---

## A02 — Cryptographic Failures

- [x] TLS partout (`sslmode=require` côté DB, HSTS côté HTTP — voir A05).
- [x] Secrets via coffre, jamais en clair. `AUTH_SECRET` = `openssl rand -base64 32`.
- [x] Mots de passe (si stockés) : `argon2id` ou `bcrypt` (cost ≥ 12). Jamais de MD5/SHA1.
- [x] Cookies de session : `httpOnly`, `secure`, `sameSite=lax|strict`.

---

## A03 — Injection (+ XSS)

**Validation/sanitisation systématique des entrées avec Zod.**

```ts
// lib/validate.ts
import { z } from "zod";

export const CreateUser = z.object({
  email: z.string().email().max(254),
  name: z.string().min(1).max(80),
  role: z.enum(["user", "admin"]).default("user"),
});

export async function parseJson<T extends z.ZodTypeAny>(req: Request, schema: T) {
  const body = await req.json().catch(() => null);
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Response(JSON.stringify({ error: result.error.flatten() }), {
      status: 422,
      headers: { "content-type": "application/json" },
    });
  }
  return result.data as z.infer<T>;
}
```

- [x] **SQL** : requêtes paramétrées / ORM (Prisma, Drizzle). Jamais de concaténation.
- [x] **XSS** : pas de `dangerouslySetInnerHTML` non assaini (sinon DOMPurify) + CSP (A05).
- [x] **Commandes/Path** : jamais d'entrée utilisateur dans `exec`/chemins fichiers sans liste blanche.

---

## A04 — Insecure Design

- [x] Modélisation des menaces (threat model) pour les flux sensibles.
- [x] Limites métier (quotas, montants max) côté serveur.
- [x] Rate limiting et anti-bruteforce sur l'authentification (voir A07).

---

## A05 — Security Misconfiguration

**En-têtes de sécurité via middleware Next.js.**

```ts
// middleware.ts
import { NextResponse, type NextRequest } from "next/server";

export function middleware(_req: NextRequest) {
  const res = NextResponse.next();
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");

  res.headers.set("Content-Security-Policy", csp);
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return res;
}

export const config = { matcher: "/:path*" };
```

- [x] Pas de stack trace / message d'erreur détaillé en production.
- [x] CORS restrictif (origines explicites, pas de `*` avec credentials).
- [x] Désactiver les endpoints/debug non nécessaires.

---

## A06 — Vulnerable and Outdated Components

- [x] `npm audit --audit-level=high` en CI (bloquant).
- [x] **Dependabot** hebdomadaire (`.github/dependabot.yml`).
- [x] **SBOM** CycloneDX généré en CI.
- [x] Épingler les actions GitHub (versions/SHA).

---

## A07 — Identification and Authentication Failures

**Auth.js v5 — sessions sécurisées + OIDC.**

```ts
// auth.ts
import NextAuth from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8 h
  trustHost: true,
  providers: [
    {
      id: "oidc",
      name: "OIDC",
      type: "oidc",
      issuer: process.env.AUTH_OIDC_ISSUER!,
      clientId: process.env.AUTH_OIDC_CLIENT_ID!,
      clientSecret: process.env.AUTH_OIDC_CLIENT_SECRET!,
      authorization: { params: { scope: process.env.AUTH_OIDC_SCOPES } },
    },
  ],
  cookies: {
    sessionToken: {
      options: { httpOnly: true, sameSite: "lax", secure: true, path: "/" },
    },
  },
  callbacks: {
    async jwt({ token, profile }) {
      if (profile?.role) token.role = profile.role; // mapping rôle au login
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.role = token.role as string;
      return session;
    },
  },
});
```

**Anti-bruteforce / rate limiting** (ex. Upstash Redis) :

```ts
// lib/ratelimit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export const loginLimiter = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "60 s"), // 5 tentatives / min / clé
  prefix: "rl:login",
});

// Usage : const { success } = await loginLimiter.limit(ip);
// if (!success) return new Response("Too Many Requests", { status: 429 });
```

- [x] MFA possible via le fournisseur OIDC.
- [x] Verrouillage/backoff après tentatives échouées.
- [x] Rotation de session après authentification (anti session fixation).

---

## A08 — Software and Data Integrity Failures

- [x] Lockfile commité ; installs reproductibles (`npm ci`).
- [x] Actions GitHub épinglées ; permissions GITHUB_TOKEN en lecture par défaut.
- [x] Valider l'intégrité des tokens OIDC (signature, `iss`, `aud`, `exp`).

---

## A09 — Security Logging and Monitoring Failures

**Logs sans données sensibles (PII/credentials masqués).**

```ts
// lib/log.ts
const REDACT = /(authorization|cookie|password|token|secret|set-cookie)/i;

export function safeLog(event: string, meta: Record<string, unknown> = {}) {
  const clean = Object.fromEntries(
    Object.entries(meta).map(([k, v]) => [k, REDACT.test(k) ? "[REDACTED]" : v]),
  );
  console.log(JSON.stringify({ ts: new Date().toISOString(), event, ...clean }));
}
```

- [x] Journaliser auth (succès/échecs), accès refusés, erreurs serveur.
- [x] Alerting sur anomalies (pics 401/403/429).

---

## A10 — Server-Side Request Forgery (SSRF)

```ts
// lib/safe-fetch.ts — liste blanche d'hôtes + blocage des IP privées
const ALLOWED_HOSTS = new Set(["api.example.com"]);

export async function safeFetch(rawUrl: string, init?: RequestInit) {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:") throw new Error("Only HTTPS allowed");
  if (!ALLOWED_HOSTS.has(url.hostname)) throw new Error("Host not allowlisted");
  // Refuser localhost / plages privées (169.254.x, 10.x, 192.168.x, 127.x)
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|localhost)/.test(url.hostname)) {
    throw new Error("Blocked internal target");
  }
  return fetch(url, { ...init, redirect: "error" }); // pas de suivi de redirection
}
```

- [x] Pas d'URL contrôlée par l'utilisateur passée à `fetch` sans liste blanche.
- [x] Bloquer les redirections et les cibles internes (metadata cloud `169.254.169.254`).

---

## Gestion des secrets

- [x] `.env*` ignoré par git ; `.env.example` sans valeurs réelles.
- [x] Injection des secrets via coffre (Doppler/Vault) ou OIDC en CI/CD.
- [x] Rotation périodique ; tokens DB/cloud au moindre privilège.
- [x] Scan `gitleaks` en CI + (recommandé) hook pre-commit.

### Hook pre-commit (optionnel)

```bash
# .git/hooks/pre-commit (ou via husky)
gitleaks protect --staged --redact --config .gitleaks.toml || {
  echo "Secret potentiel détecté — commit bloqué."; exit 1;
}
```
