# Checklist sécurité (OWASP Top 10 2021 — opérationnelle)

À cocher avant tout merge sur `main`. Référencée par l'agent `04-security`.

## A01 — Broken Access Control

- [ ] Toute route privée a un middleware d'auth + autorisation (RBAC ou ABAC).
- [ ] Tests d'autorisation : user A ne peut pas lire/écrire les données de user B.
- [ ] Pas d'IDOR (ID prédictifs → préférer UUID v7 ou ULID).

## A02 — Cryptographic Failures

- [ ] HTTPS partout (HSTS `max-age=63072000; includeSubDomains; preload`).
- [ ] Mots de passe hashés en **argon2id** (ou bcrypt cost ≥ 12).
- [ ] Secrets stockés dans un vault (Doppler / AWS Secrets Manager / Vault), jamais en clair.
- [ ] Pas de JWT signé `HS256` avec secret faible — préférer RS256/EdDSA ou sessions opaques.

## A03 — Injection

- [ ] ORM ou requêtes paramétrées exclusivement (jamais de concat SQL).
- [ ] Validation Zod / Pydantic systématique sur tout input externe.
- [ ] Échappement contextuel côté template (React échappe par défaut, pas de `dangerouslySetInnerHTML` sans purification DOMPurify).

## A04 — Insecure Design

- [ ] Threat model STRIDE documenté pour chaque feature majeure.
- [ ] Rate limiting sur endpoints sensibles (login, signup, reset, paiement).
- [ ] Limites métier explicites (max items par compte, taille upload, etc.).

## A05 — Security Misconfiguration

- [ ] Headers HTTP :
  - `Strict-Transport-Security`
  - `Content-Security-Policy` (nonce-based, pas de `unsafe-inline`)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` minimal
  - `X-Frame-Options: DENY`
- [ ] Pas de stack trace exposé en prod.
- [ ] Endpoints de debug désactivés en prod (`/health` OK, `/debug` KO).

## A06 — Vulnerable Components

- [ ] `osv-scanner` en CI, échec si CVE High/Critical sans patch.
- [ ] Dependabot activé (npm, pip, docker, github-actions).
- [ ] Aucune dépendance non maintenue (> 12 mois sans release).

## A07 — Identification & Authentication Failures

- [ ] MFA disponible (TOTP minimum).
- [ ] Cookies de session : `HttpOnly`, `Secure`, `SameSite=Lax` (ou `Strict` si possible), expiration courte + refresh.
- [ ] Verrouillage progressif après échecs (rate limit + captcha si abusif).
- [ ] Reset password : token unique, à usage unique, expiration ≤ 1h.

## A08 — Software & Data Integrity Failures

- [ ] Images conteneur signées (cosign) si registry compatible.
- [ ] SBOM généré (syft) et stocké comme artefact CI.
- [ ] Pas de `curl | bash` dans les scripts de déploiement.

## A09 — Security Logging & Monitoring Failures

- [ ] Logs d'audit pour : login, mutation sensible, changement de rôle, accès admin.
- [ ] Alertes : 5+ logins échoués/min, accès admin hors horaires, taux d'erreur 5xx > 1 % 5 min.
- [ ] Logs : pas de PII en clair (email partiel, password masqué, token redacted).

## A10 — Server-Side Request Forgery

- [ ] Allowlist d'URLs sortantes si l'app fetch côté serveur.
- [ ] Blocage des IP privées / metadata cloud (169.254.169.254, 10.0.0.0/8, etc.).
- [ ] Timeout strict (≤ 5s) sur tout fetch sortant.

---

## Bonus — secrets & supply chain

- [ ] `gitleaks` en CI, échec si secret détecté.
- [ ] GitHub Actions OIDC vers cloud (pas de clés long-lived).
- [ ] Branche `main` protégée : review obligatoire, statuts CI obligatoires, pas de force-push.
