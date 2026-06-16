# Politique de sécurité

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir d'issue publique pour une faille de sécurité.

- Utilisez les **GitHub Security Advisories** (onglet *Security* → *Report a vulnerability*),
  ou contactez l'équipe via le canal privé interne.
- Incluez : description, impact, étapes de reproduction, version/commit concernés.
- Engagement : accusé de réception sous 72 h, évaluation et plan de correction communiqués.

Merci de respecter une **divulgation responsable** : laissez-nous corriger avant publication.

## Versions supportées

| Version | Supportée          |
| ------- | ------------------ |
| `main`  | :white_check_mark: |

## Modèle de sécurité (by design — OWASP Top 10:2021)

| Risque OWASP | Contre-mesure dans ce repo |
| --- | --- |
| A01 Broken Access Control | RBAC **deny by default** (`examples/.../lib/rbac.ts`), authz explicite par endpoint |
| A02 Cryptographic Failures | Sessions Auth.js chiffrées, `AUTH_SECRET` hors repo, TLS/HSTS |
| A03 Injection | Validation/sanitisation **Zod** sur toute entrée, requêtes paramétrées |
| A04 Insecure Design | Moindre privilège, défense en profondeur, secrets en coffre |
| A05 Security Misconfiguration | En-têtes de sécurité + CSP via middleware, `.env.example` |
| A06 Vulnerable Components | Dependabot, `npm audit` CI, SBOM CycloneDX, dependency-review |
| A07 Identification/Auth Failures | OIDC, anti-bruteforce / rate limiting, cookies `HttpOnly`/`Secure`/`SameSite` |
| A08 Software & Data Integrity | SBOM, actions GitHub épinglées, intégrité des dépendances |
| A09 Logging & Monitoring Failures | Logs structurés avec **masquage PII/credentials** |
| A10 SSRF | Allowlist d'URLs sortantes, validation des cibles côté serveur |

## Gestion des secrets

- **Aucun secret en clair** dans le repo (vérifié par gitleaks en CI).
- Source de vérité : coffre (Doppler / HashiCorp Vault) → injection runtime.
- `.env.example` documente les variables **sans valeurs réelles**.
- Rotation régulière des secrets et **moindre privilège** pour tous les tokens et accès DB/cloud.

## Outils de sécurité automatisés

- **CodeQL** (SAST) — `.github/workflows/codeql.yml`
- **gitleaks** (scan de secrets) — `.github/workflows/gitleaks.yml`
- **Dependency Review** + **npm audit** + **SBOM** — `.github/workflows/`
- **Dependabot** — `.github/dependabot.yml`
