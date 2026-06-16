# Checklist sécurité — OWASP Top 10:2021 (secure by design)

Statut : `[ ]` à faire · `[x]` en place dans ce repo · `[~]` partiel / dépend de l'app.

## A01 — Broken Access Control
- [ ] **Deny by default** : tout endpoint sensible exige une autorisation explicite.
- [ ] RBAC centralisé (un seul point de décision d'autorisation, pas de check ad hoc dispersé).
- [ ] Vérification d'ownership sur chaque ressource (anti-IDOR), pas seulement l'authentification.
- [ ] Contrôles d'accès côté serveur (jamais uniquement masqués côté UI).

```ts
// Pattern "deny by default" pour une route protégée (Auth.js v5)
import { auth } from "@/auth";
export const GET = auth(async (req) => {
  if (!req.auth) return new Response("Unauthorized", { status: 401 });
  if (!req.auth.user.roles?.includes("admin")) {
    return new Response("Forbidden", { status: 403 });
  }
  // ... logique autorisée
});
```

## A02 — Cryptographic Failures
- [x] Secrets hors du repo (`.gitignore` + `.env.example`), coffre en prod (Doppler/Vault).
- [ ] TLS partout ; HSTS activé (voir `docs/security-headers.md`).
- [ ] `AUTH_SECRET` fort (`openssl rand -base64 32`) + rotation.
- [ ] Mots de passe hashés avec argon2id/bcrypt (jamais de chiffrement réversible).
- [ ] Cookies de session : `HttpOnly`, `Secure`, `SameSite=Lax|Strict`.

## A03 — Injection
- [ ] Requêtes paramétrées / ORM (jamais de concaténation SQL).
- [ ] **Validation des entrées avec Zod** à la frontière (body, query, params, headers).
- [ ] Sortie échappée (le rendu React échappe par défaut ; éviter `dangerouslySetInnerHTML`).

```ts
import { z } from "zod";
const Body = z.object({ email: z.string().email(), age: z.number().int().min(0).max(120) });
const parsed = Body.safeParse(await req.json());
if (!parsed.success) return Response.json({ error: "Invalid input" }, { status: 400 });
```

## A04 — Insecure Design
- [ ] Modélisation des menaces sur les flux sensibles (auth, paiement, export de données).
- [x] **Rate limiting / anti-bruteforce** sur login & endpoints coûteux (store Redis prévu).
- [ ] Limites métier (quotas, tailles de payload, pagination max).

## A05 — Security Misconfiguration
- [x] En-têtes de sécurité (CSP, HSTS, nosniff, Referrer-Policy…) — `docs/security-headers.md`.
- [x] `X-Powered-By` désactivé (`poweredByHeader: false`).
- [ ] Pas de message d'erreur verbeux / stacktrace en prod.
- [ ] CORS restrictif (origines allowlistées, pas de `*` avec credentials).

## A06 — Vulnerable & Outdated Components
- [x] Dependabot (npm + github-actions).
- [x] `npm audit` + `dependency-review` en CI ; SBOM CycloneDX généré.
- [ ] Politique de mise à jour des dépendances critiques (SLA patch).

## A07 — Identification & Authentication Failures
- [ ] Auth.js v5 / OIDC ; pas d'auth maison.
- [x] **CSRF** : protection activée (voir note ci-dessous).
- [ ] MFA pour comptes sensibles ; verrouillage progressif après échecs.
- [ ] Invalidation de session à la déconnexion / changement de mot de passe.

> CSRF : Auth.js applique le double-submit cookie sur ses propres routes. Pour les
> mutations applicatives, privilégier des cookies `SameSite` + tokens anti-CSRF sur
> les formulaires non-API, ou des en-têtes custom vérifiés côté serveur.

## A08 — Software & Data Integrity Failures
- [x] Actions GitHub épinglées par version + Dependabot sur la CI.
- [ ] Vérifier l'intégrité des artefacts (lockfile commité, `npm ci`).
- [ ] Pas de désérialisation de données non fiables.

## A09 — Security Logging & Monitoring Failures
- [ ] Logs des événements d'auth (succès/échec) **sans PII ni credentials**.
- [ ] Masquage systématique des secrets/tokens dans les logs.
- [ ] Alerting sur pics d'échecs d'auth / 403.

```ts
const redact = (s?: string) => (s ? s.slice(0, 2) + "***" : undefined);
logger.info("login_attempt", { user: redact(email), ok: false }); // jamais le mot de passe
```

## A10 — Server-Side Request Forgery (SSRF)
- [ ] Allowlist stricte des URLs sortantes ; bloquer les IP privées/loopback/metadata (169.254.169.254).
- [ ] Pas de suivi de redirection vers des hôtes non autorisés.
- [ ] Timeouts et tailles de réponse bornés sur les fetch sortants.

---

## Principe du moindre privilège
- [ ] Compte DB applicatif restreint (pas de superuser) ; TLS DB activé.
- [ ] Tokens cloud à portée minimale, courte durée, rotation automatique.
- [ ] Permissions GitHub Actions minimales (`permissions: contents: read` par défaut). _(en place)_
