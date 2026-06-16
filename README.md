# Agentic Web Platform

Base de projet **enterprise-grade** pour apprendre à construire une application
web moderne pilotée par une **équipe d'agents IA** (sécurité, tests, déploiement,
observabilité), en **amélioration continue**.

Stack : **Next.js 16 · React 19 · TypeScript · pnpm (monorepo)**.

## Piliers

- **Sécurité by design** — en-têtes OWASP, validation d'env (Zod), secrets hors
  du code, `pnpm audit` + Gitleaks + Dependabot + CodeQL.
- **CI/CD intégré** — lint, typecheck, tests unitaires (Vitest) & e2e
  (Playwright), build, scan sécurité à chaque push.
- **Observabilité** — logs structurés (pino), endpoint `/api/health`, prêt pour
  OpenTelemetry.
- **Amélioration continue** — une équipe d'agents propose des optimisations en
  boucle (voir `docs/agents/`).

## Structure

```
.
├── apps/web/              # Application Next.js (App Router, src/)
│   ├── src/app/           # Pages + API routes (/api/health)
│   ├── src/lib/           # env (Zod), logger (pino), logique testable
│   ├── e2e/               # Tests Playwright
│   └── Dockerfile         # Image standalone non-root
├── docs/
│   ├── agents/            # Architecture + prompts système réutilisables
│   └── ROADMAP.md         # Roadmap en 5 étapes
└── .github/workflows/     # CI, CodeQL, Deploy
```

## Démarrage

```bash
pnpm install
cp .env.example .env.local   # puis renseigner les valeurs
pnpm dev                     # http://localhost:3000
```

## Scripts

| Commande         | Description                   |
| ---------------- | ----------------------------- |
| `pnpm dev`       | Serveur de développement      |
| `pnpm build`     | Build de production           |
| `pnpm lint`      | ESLint                        |
| `pnpm typecheck` | Vérification des types        |
| `pnpm test`      | Tests unitaires (Vitest)      |
| `pnpm test:e2e`  | Tests end-to-end (Playwright) |
| `pnpm format`    | Formatage Prettier            |

## L'équipe d'agents

Voir [`docs/agents/README.md`](docs/agents/README.md) pour l'architecture et
[`docs/agents/prompts/`](docs/agents/prompts/) pour les prompts système
réutilisables (Orchestrateur, Architecte, Sécurité, Tests/QA, Revue de code,
Déploiement, Observabilité).

## Roadmap

Voir [`docs/ROADMAP.md`](docs/ROADMAP.md) — 5 étapes incrémentales, avec les
agents mobilisés à chaque étape.
