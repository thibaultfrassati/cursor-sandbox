# cursor-sandbox

Sandbox pour apprendre à construire des applications web modernes pilotées par un **système multi-agents IA**, avec une stack employable, sécurisée by design et en amélioration continue.

## Démarrage rapide

1. Lis l'architecture cible : [`docs/01-stack-et-architecture.md`](./docs/01-stack-et-architecture.md)
2. Suis la roadmap en 5 étapes : [`docs/00-roadmap.md`](./docs/00-roadmap.md)
3. Découvre les agents et leur orchestration : [`agents/README.md`](./agents/README.md)

## Le système d'agents (résumé)

| Étape | Agents | Objectif |
|---|---|---|
| 1. Cadrage & Architecture | Orchestrateur, Architecte | Squelette de projet exécutable |
| 2. Fondations & Sécurité | Sécurité, Backend | Auth + bases sécurisées (OWASP) |
| 3. Développement Produit | Frontend, Backend | 1ʳᵉ feature de bout en bout |
| 4. Qualité & CI/CD | Tests-QA, DevOps-CICD | Tests + pipeline automatisé |
| 5. Observabilité & Amélioration | Observabilité, Amélioration-Continue | Logs/alertes + boucle d'optimisation |

## Stack recommandée (TL;DR)

Next.js 15 · React 19 · TypeScript · Tailwind v4 / shadcn/ui · NestJS (Node 22) · PostgreSQL + Prisma · FastAPI (Python) pour l'IA · Vitest/Playwright · GitHub Actions · Docker · OpenTelemetry + Sentry.

Détails et justifications dans [`docs/01-stack-et-architecture.md`](./docs/01-stack-et-architecture.md).

## Principes

- **Sécurité by design** (OWASP Top 10)
- **CI/CD dès le jour 1**
- **Observabilité** (logs JSON, traces, alertes)
- **Amélioration continue** (optimisations + mini-défis après chaque livrable)
