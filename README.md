# cursor-sandbox
Repository for Cursor. Sandbox to test AI

## Sécurité (by design — OWASP Top 10:2021)

Base de sécurité posée dans ce repo :

- Politique de divulgation : [`SECURITY.md`](./SECURITY.md)
- Checklist sécurité : [`docs/security-checklist.md`](./docs/security-checklist.md)
- Briques Next.js / Auth.js v5 : [`examples/nextjs-security/`](./examples/nextjs-security/)
- CI sécurité : CodeQL, gitleaks, dependency-review, npm audit, SBOM, Dependabot (`.github/`)
- Gestion des secrets : `.env.example` (aucun secret en clair ; coffre Doppler/Vault)

