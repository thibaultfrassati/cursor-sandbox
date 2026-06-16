# Politique de sécurité

## Signaler une vulnérabilité

Merci de signaler toute vulnérabilité de manière responsable via les
[GitHub Security Advisories](../../security/advisories/new) (divulgation privée),
plutôt que par une issue publique.

## Pratiques en place

- **Secrets** : jamais committés. `.env.local` (gitignored) en dev ; secret
  store (AWS Secrets Manager/SSM, Vault, Doppler) en prod. Scan Gitleaks en CI.
- **Dépendances** : `pnpm audit` (échec sur high/critical), Dependabot, lockfile
  gelé en CI.
- **SAST** : CodeQL sur chaque PR et hebdomadaire.
- **En-têtes HTTP** : CSP, HSTS, X-Content-Type-Options, X-Frame-Options,
  Referrer-Policy, Permissions-Policy (`apps/web/next.config.ts`).
- **Validation des entrées** : Zod côté serveur (env et payloads).
- **Logs** : redaction des champs sensibles (`apps/web/src/lib/logger.ts`).

## Référentiel

Nous suivons l'OWASP Top 10. Voir
[`docs/agents/prompts/security.md`](docs/agents/prompts/security.md) pour la
checklist appliquée par l'agent Sécurité.
