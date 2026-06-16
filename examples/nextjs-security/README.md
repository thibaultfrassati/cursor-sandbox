# Briques de sécurité — Next.js (App Router) + Auth.js v5

Implémentations de référence **directement applicables** pour une app Next.js
sécurisée by design. Copier les fichiers à la racine d'un projet Next.js et
installer les dépendances :

```bash
npm i next-auth@beta zod
# optionnel (rate limiting distribué)
npm i @upstash/ratelimit @upstash/redis
```

| Fichier | Rôle | OWASP |
| --- | --- | --- |
| `middleware.ts` | En-têtes de sécurité + CSP avec nonce | A05 |
| `next.config.mjs` | En-têtes statiques de repli (HSTS, etc.) | A05 |
| `auth.ts` | Auth.js v5 / OIDC, sessions cookies durcies | A02/A07 |
| `lib/rbac.ts` | Autorisation **deny by default** | A01 |
| `lib/validation.ts` | Validation/sanitisation Zod | A03 |
| `lib/rate-limit.ts` | Rate limiting / anti-bruteforce | A07 |
| `lib/logger.ts` | Logs avec masquage PII/credentials | A09 |
| `lib/ssrf.ts` | Garde-fou anti-SSRF (allowlist) | A10 |
| `app/api/example/route.ts` | Endpoint sensible : authn + authz + Zod + rate limit | A01/A03 |

> Note : exemples pédagogiques. Adapter le fournisseur OIDC, les origines CSP et
> la politique RBAC au contexte réel.
