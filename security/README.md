# Security baseline — Drop-in artefacts

Cette baseline est un **kit de démarrage sécurité** pour un projet Next.js 15 / Auth.js v5.
Tous les fichiers d'exemple (`*.example.ts`) sont à recopier dans `src/` avec
le bon nom (`auth.example.ts` → `src/auth.ts`, etc.) une fois l'app initialisée.

## Mapping fichiers → destinations

| Fichier ici                          | Destination dans l'app           | Rôle                              |
| ------------------------------------ | -------------------------------- | --------------------------------- |
| `next.config.example.ts`             | `next.config.ts`                 | En-têtes statiques + HTTPS forcé  |
| `middleware.example.ts`              | `src/middleware.ts`              | CSP nonce-based + matchers        |
| `auth.example.ts`                    | `src/auth.ts`                    | Auth.js v5 OIDC + cookies sûrs    |
| `rbac.example.ts`                    | `src/lib/auth/rbac.ts`           | RBAC deny-by-default              |
| `validation.example.ts`              | `src/lib/validation.ts`          | Schémas Zod réutilisables         |
| `rate-limit.example.ts`              | `src/lib/rate-limit.ts`          | Anti-bruteforce + rate limit      |
| `csrf.example.ts`                    | `src/lib/csrf.ts`                | CSRF guard Route Handlers         |
| `logger.example.ts`                  | `src/lib/logger.ts`              | Logger Pino avec redaction PII    |

## Dépendances à ajouter

```bash
npm i next-auth@beta zod @upstash/ratelimit @upstash/redis pino
npm i -D @types/node
```

## Vérification rapide (smoke test sécurité)

```bash
# 1. En-têtes HTTP
curl -sI https://localhost:3000 | grep -Ei 'strict-transport|content-security|x-frame|x-content|referrer|permissions'

# 2. Pas de secret committé
gitleaks detect --config .gitleaks.toml --no-banner

# 3. Pas de vulnérabilité critique
npm audit --audit-level=high
```

## Pre-commit (optionnel mais recommandé)

```bash
npx husky init
echo 'gitleaks protect --staged --redact --config .gitleaks.toml' > .husky/pre-commit
chmod +x .husky/pre-commit
```
