# cursor-sandbox

Repository for Cursor. Sandbox to test AI.

## Fondation sécurité (secure by design — OWASP Top 10:2021)

Ce dépôt embarque une base de sécurité réutilisable pour une app Next.js + Auth.js v5/OIDC :

| Domaine | Fichier(s) |
| --- | --- |
| En-têtes (CSP nonce, HSTS, X-CTO, Referrer-Policy) | `src/lib/security/headers.ts`, `src/middleware.ts`, `next.config.mjs` |
| Auth OIDC + sessions sécurisées | `src/auth.ts`, `src/types/next-auth.d.ts` |
| Authz RBAC *deny by default* (anti-IDOR) | `src/lib/security/authz.ts` |
| Validation/sanitisation (Zod) | `src/lib/security/validation.ts` |
| Rate limiting / anti-bruteforce | `src/lib/security/rate-limit.ts` |
| Logs masqués (PII/credentials) | `src/lib/security/logger.ts` |
| Garde anti-SSRF | `src/lib/security/ssrf.ts` |
| Endpoint patron sécurisé | `src/app/api/example/route.ts` |
| Secrets | `.env.example`, `.gitleaks.toml` |
| CI (CodeQL, gitleaks, npm audit, SBOM, Dependabot) | `.github/workflows/`, `.github/dependabot.yml` |
| Politique de divulgation | `SECURITY.md` |

### Démarrage

```bash
cp .env.example .env.local   # puis renseigner via Doppler/Vault (jamais committer)
npm install
npm run dev
```

### Scans sécurité

```bash
npm run audit          # vulnérabilités dépendances (échec >= high)
npm run secrets:scan   # gitleaks
npm run sbom           # CycloneDX SBOM
```
