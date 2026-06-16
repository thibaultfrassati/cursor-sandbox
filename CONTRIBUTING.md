# Contribuer

## Prérequis

- Node ≥ 20.11 (cf. `.nvmrc`)
- pnpm ≥ 9 (`corepack enable`)
- Docker (optionnel pour Postgres local)

## Cycle de dev

```bash
pnpm install
docker compose up -d db
pnpm --filter web dev
```

## Conventions

- **Commits** : [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `perf:`, `test:`, `ci:`).
- **Branches** : `feat/<slug>`, `fix/<slug>`. Pour les agents Cursor : `cursor/<slug>-<id>`.
- **PRs** : utilisez le template `.github/PULL_REQUEST_TEMPLATE.md`. CI verte = obligatoire.
- **Code style** : Prettier + ESLint (flat config). Husky lance `lint-staged` au pre-commit.

## Comment utiliser les agents

Voir [`agents/README.md`](agents/README.md). Pour un cycle complet de feature :

1. Saisis l'objectif à l'orchestrateur (`agents/00-orchestrator.md`).
2. Laisse l'orchestrateur déléguer aux spécialistes.
3. Valide humainement avant merge.
