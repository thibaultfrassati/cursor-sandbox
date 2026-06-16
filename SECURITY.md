# Politique de sécurité

## Signalement d'une vulnérabilité

Merci de **ne pas** ouvrir d'issue publique pour une faille de sécurité.

- Contact : `security@example.com` (PGP disponible sur demande).
- Délai de première réponse visé : 72 h.
- Merci de fournir : description, impact, étapes de reproduction, version concernée.

Nous suivons une divulgation coordonnée et créditons les rapporteurs qui le souhaitent.

## Versions supportées

| Version | Supportée |
| ------- | --------- |
| main    | ✅        |

## Principes de sécurité du projet (secure by design)

Aligné OWASP Top 10:2021 :

- **A01 Broken Access Control** — authz *deny by default* (`src/lib/security/authz.ts`),
  contrôle d'*ownership* (anti-IDOR).
- **A02 Cryptographic Failures** — secrets hors repo, cookies `__Host-` `httpOnly`/`secure`,
  HSTS preload en prod.
- **A03 Injection** — validation/sanitisation systématique via Zod (`validation.ts`).
- **A05 Security Misconfiguration** — en-têtes durcis (CSP nonce, X-CTO, Referrer-Policy…),
  `poweredByHeader: false`.
- **A07 Auth Failures** — Auth.js v5/OIDC (PKCE, state, nonce), rate limiting anti-bruteforce.
- **A09 Logging Failures** — logs JSON avec masquage PII/credentials (`logger.ts`).
- **A10 SSRF** — garde sur les fetch sortants pilotés par l'utilisateur (`ssrf.ts`).

## Gestion des secrets

- Aucun secret en clair dans le dépôt. `.env.example` documente les variables.
- Injection via coffre (Doppler / Vault) en local et CI/prod.
- Scan automatique : `gitleaks` (CI + pre-commit recommandé).

## Chaîne d'outils sécurité (CI)

- **SAST** : CodeQL (`security-extended`).
- **Secrets** : gitleaks.
- **Dépendances** : `npm audit` (échec ≥ high), Dependabot hebdomadaire.
- **SBOM** : CycloneDX généré et archivé.
