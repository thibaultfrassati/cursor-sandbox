# Checklist Sécurité (OWASP Top 10:2021)

État de la base sécurité posée dans ce repo. `[x]` = fourni/configuré ici,
`[ ]` = à compléter quand l'application existera.

## Gestion des secrets

- [x] `.gitignore` bloque `.env*` (sauf `.env.example`), clés et certificats
- [x] `.env.example` documente les variables (OIDC, DB, Auth.js) sans valeurs réelles
- [x] Scan de secrets en CI (gitleaks) + règle `AUTH_SECRET`
- [ ] Secrets stockés en coffre (Doppler / Vault) et injectés au runtime
- [ ] Rotation périodique + moindre privilège sur tous les tokens

## Authentification / Autorisation

- [x] Modèle Auth.js v5 / OIDC avec PKCE + state + nonce (`examples/.../auth.ts`)
- [x] Sessions JWT chiffrées, cookies `HttpOnly`/`SameSite`/`Secure` (prod)
- [x] RBAC **deny by default** (`examples/.../lib/rbac.ts`)
- [x] Endpoint modèle : authn + authz explicite + 401/403 (`app/api/example/route.ts`)
- [ ] Brancher le claim de rôle réel du fournisseur OIDC

## En-têtes de sécurité

- [x] CSP stricte avec nonce par requête (`middleware.ts`)
- [x] HSTS (prod), `X-Content-Type-Options: nosniff`, `Referrer-Policy`
- [x] `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `Permissions-Policy`
- [x] `poweredByHeader: false` (pas de fuite de stack)

## Entrées & abus

- [x] Validation/sanitisation Zod, schémas `.strict()` (`lib/validation.ts`)
- [x] Rate limiting / anti-bruteforce (`lib/rate-limit.ts`)
- [x] Protection CSRF (Auth.js : cookies `SameSite` + tokens intégrés)
- [x] Garde-fou anti-SSRF par allowlist (`lib/ssrf.ts`)

## Chaîne d'appro & SAST

- [x] CodeQL (SAST) en CI
- [x] Dependabot (npm + github-actions)
- [x] `npm audit` (échec sur high/critical)
- [x] Dependency Review sur PR (severity + licences)
- [x] SBOM CycloneDX généré et archivé

## Journalisation

- [x] Logs JSON structurés avec masquage PII/credentials (`lib/logger.ts`)
- [ ] Centralisation SIEM + alerting sur événements d'auth

## Durcissement repo (recommandé, hors fichiers)

- [ ] Branch protection sur `main` : revue obligatoire + checks CI verts
- [ ] Activer GitHub Secret Scanning + Push Protection
- [ ] Épingler les actions GitHub par SHA (intégrité — A08)
