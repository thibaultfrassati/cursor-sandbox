# Politique de sécurité

## Signaler une vulnérabilité

- **Ne pas** ouvrir d'issue publique pour une faille de sécurité.
- Utiliser **GitHub Security Advisories** (onglet *Security > Report a vulnerability*)
  ou écrire à `security@example.com` (à adapter).
- Inclure : description, impact, étapes de reproduction, version/commit concerné.
- Objectif d'accusé de réception : sous 72 h. Divulgation coordonnée.

## Versions supportées

| Version | Supportée          |
| ------- | ------------------ |
| `main`  | :white_check_mark: |

## Principes (Security by Design — OWASP Top 10:2021)

- **Deny by default** : tout endpoint sensible exige une autorisation explicite.
- **Moindre privilège** : tokens, comptes DB et accès cloud strictement limités.
- **Pas de secret en clair** dans le repo (`.env*` ignoré, `.env.example` documenté,
  coffre Doppler/Vault, OIDC).
- **Logs sans données sensibles** : PII et credentials masqués.
- **Défense en profondeur** : en-têtes de sécurité, validation Zod, CSRF, rate limiting.

## Contrôles automatisés en place

| Contrôle              | Outil / fichier                              |
| --------------------- | -------------------------------------------- |
| SAST                  | `.github/workflows/codeql.yml`               |
| Scan de secrets       | `.github/workflows/security-scan.yml` + `.gitleaks.toml` |
| Audit de dépendances  | `npm audit` (CI) + `.github/dependabot.yml`  |
| SBOM                  | CycloneDX (CI)                               |
| Hygiène secrets       | `.gitignore` + `.env.example`                |

Guide détaillé et correctifs prêts à l'emploi : [`docs/security/owasp-top10-2021.md`](docs/security/owasp-top10-2021.md).
