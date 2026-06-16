# Security Policy

## Reporting a Vulnerability

- **Contact privé** : `security@example.com` (PGP key dans `/.well-known/security.txt`).
- **NE PAS** ouvrir d'issue publique pour une faille non-divulguée.
- SLA de premier accusé de réception : **48 h ouvrées**.
- Politique de divulgation coordonnée : 90 jours par défaut (négociable).

## Scope

Toutes les branches `main` et `release/*` du dépôt, ainsi que les sous-domaines de
production listés dans `security.txt`.

## Supported Versions

| Version | Supportée |
| ------- | --------- |
| `main`  | ✅        |
| `< N-1` | ❌        |

## Mesures de sécurité by design (OWASP Top 10:2021)

| # | OWASP                                | Mitigation en place                                                                 |
| - | ------------------------------------ | ----------------------------------------------------------------------------------- |
| 1 | A01 Broken Access Control            | RBAC central (`src/lib/auth/rbac.ts`), deny-by-default, vérif côté serveur          |
| 2 | A02 Cryptographic Failures           | TLS 1.2+ obligatoire, HSTS preload, secrets en coffre, hash Argon2id pour mots de passe |
| 3 | A03 Injection                        | Zod sur **toutes** les entrées, requêtes paramétrées (Prisma), CSP stricte          |
| 4 | A04 Insecure Design                  | Threat modeling par feature, revue d'archi sécurité avant merge                     |
| 5 | A05 Security Misconfiguration        | En-têtes via `next.config.ts` + middleware, audit `npm audit` en CI                 |
| 6 | A06 Vulnerable & Outdated Components | Dependabot hebdo + `npm audit --audit-level=high` bloquant en CI + SBOM             |
| 7 | A07 Identification & Authn Failures  | Auth.js v5 / OIDC, sessions JWT signées + rotation, rate limit login                |
| 8 | A08 Software & Data Integrity        | Lockfiles commités, CI signée, SBOM (CycloneDX), provenance SLSA niveau 2           |
| 9 | A09 Security Logging & Monitoring    | Logs structurés, PII masquée, alerting sur 401/403/5xx anormaux                     |
| 10| A10 SSRF                             | Allow-list d'URL sortantes, pas de fetch côté serveur avec input utilisateur brut   |

## Secrets management

- **Aucun** secret en clair dans le repo (gitleaks bloquant en pre-commit + CI).
- Local : `.env` ignoré par git (`.gitignore`), chargé via `direnv` ou `doppler run`.
- CI/CD : OIDC short-lived tokens (GitHub → Cloud) ; pas de PAT longue durée.
- Prod : Vault/Doppler, rotation 90 jours, audit log activé.

## Réponse à incident

1. Confiner (révoquer credentials, isoler service).
2. Préserver les preuves (logs, snapshots).
3. Communiquer (RACI dans `docs/incident-response.md`).
4. Post-mortem blameless sous 7 jours.
