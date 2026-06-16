# Politique de sécurité

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir d'issue publique pour une faille de sécurité.

- Utilisez **GitHub Security Advisories** (onglet *Security* → *Report a vulnerability*),
  ou contactez l'équipe à l'adresse définie dans le coffre interne (à renseigner).
- Incluez : description, impact, étapes de reproduction, version/commit concerné.
- Engagement indicatif : accusé de réception sous 72 h, évaluation sous 7 jours.

Merci de respecter une divulgation coordonnée : laissez-nous corriger avant publication.

## Périmètre

- Authentification / autorisation (Auth.js v5 / OIDC, sessions, RBAC).
- Exposition de données (PII), injection, SSRF, broken access control, mauvaise config.
- Chaîne d'approvisionnement (dépendances, Actions GitHub).

## Pratiques en place

- **Secrets** : aucun secret en clair dans le repo. `.env*` ignoré (sauf `.env.example`).
  Source de vérité prod : coffre (Doppler / Vault). Voir [`docs/SECURITY-CHECKLIST.md`](docs/SECURITY-CHECKLIST.md).
- **SAST** : CodeQL (`security-and-quality`).
- **Scan de secrets** : gitleaks (CI + pre-commit recommandé).
- **Dépendances** : Dependabot, `npm audit`, `dependency-review`, SBOM CycloneDX.
- **En-têtes** : CSP, HSTS, X-Content-Type-Options, Referrer-Policy, etc.
  (référence applicable dans [`docs/security-headers.md`](docs/security-headers.md)).

## Versions supportées

Le `main` reçoit les correctifs de sécurité. Les versions taggées suivront une
matrice de support à définir lors de la première release.
