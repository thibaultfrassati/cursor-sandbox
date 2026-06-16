# Cursor Sandbox — Atelier d'agents IA pour applis web modernes

> Starter **production-grade** pour apprendre à construire une application web sécurisée, observable et en amélioration continue, **pilotée par une équipe d'agents IA Cursor**.

## Stack par défaut (orientée CV / grandes entreprises)

| Couche               | Choix                                                                   | Pourquoi                                                         |
| -------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Frontend / Fullstack | **Next.js 15** (App Router, RSC, Turbopack)                             | Stack n°1 demandée en entreprise pour le React fullstack moderne |
| Langage              | **TypeScript 5** en `strict`                                            | Standard non négociable en grande boîte                          |
| UI                   | **Tailwind CSS 4** + Radix primitives (shadcn-friendly)                 | Vélocité + accessibilité                                         |
| Auth                 | **Auth.js v5** (NextAuth)                                               | Référence du marché Next.js                                      |
| DB / ORM             | **PostgreSQL** + **Drizzle ORM**                                        | Postgres = standard cloud, Drizzle = TS-first et performant      |
| Validation           | **Zod**                                                                 | Schémas runtime + types inférés                                  |
| Tests                | **Vitest** + **Playwright** + **Testing Library**                       | Unit + e2e qui scalent                                           |
| Lint / Format        | **ESLint flat config** + **Prettier** + **Husky** + **lint-staged**     | Qualité gate locale                                              |
| Observabilité        | **Pino** (logs JSON) + **OpenTelemetry** (traces)                       | Standard CNCF                                                    |
| CI/CD                | **GitHub Actions** (lint, type, test, build, CodeQL, dependency-review) | Sécurité supply-chain incluse                                    |
| Conteneur            | **Docker** multi-stage + **docker-compose** (Postgres)                  | Déploiement reproductible                                        |
| Package manager      | **pnpm** (workspaces)                                                   | Rapide, économe, prêt monorepo                                   |

> Tous ces choix sont des **standards d'entreprise** (FAANG, scale-ups françaises, ESN). Ils sont remplaçables ; voir `docs/adr/` pour les décisions.

## Démarrage rapide

```bash
corepack enable
pnpm install
cp apps/web/.env.example apps/web/.env.local
docker compose up -d db
pnpm --filter web db:migrate
pnpm --filter web dev
```

L'app tourne sur `http://localhost:3000`, et `GET /api/health` doit retourner `{ "status": "ok" }`.

## Les agents Cursor

Voir [`agents/README.md`](agents/README.md). 7 agents collaborent :

```
            ┌──────────────────────┐
            │ 00 Orchestrateur     │
            └─────────┬────────────┘
   ┌────────┬─────────┼──────────┬──────────┬──────────┐
   ▼        ▼         ▼          ▼          ▼          ▼
 Architecte Sécurité Tests    DevOps  Observabilité  Amélio
   (01)     (02)    (03)      (04)       (05)        (06)
```

## Roadmap

Voir [`docs/ROADMAP.md`](docs/ROADMAP.md) — 5 étapes, chacune associée à un sous-ensemble d'agents.

## Mode apprentissage actif

Chaque livrable se termine par un **mini-défi** (cf. `docs/ROADMAP.md`). À toi de jouer.
