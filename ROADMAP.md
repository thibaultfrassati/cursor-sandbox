# Roadmap — 5 étapes pour ton app web pilotée par agents

Cette roadmap est conçue pour t'amener d'un repo vide à une application web moderne, sécurisée, déployée, observée et en amélioration continue. Chaque étape liste les agents à activer, le livrable attendu et le critère de "done".

---

## Étape 1 — Cadrage & Architecture

**Objectif** : transformer une idée en plan technique exécutable.

| Agent             | Rôle dans l'étape                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| 00 Orchestrator   | Décompose le brief, route vers Architect.                                  |
| 01 Architect      | Produit l'ADR, le schéma C4, le modèle de données, le contrat d'API.       |
| 04 Security       | Threat model initial, choix d'auth, plan secrets.                          |
| 08 Improvement    | Mini-défi : redessiner le schéma sans regarder.                            |

**Livrables**
- `docs/adr/ADR-001-stack.md`
- `docs/architecture.md` (diagramme + flux)
- `prisma/schema.prisma` (ou DDL SQL) initial
- `openapi.yaml` ou `apps/api/router.ts` (tRPC)

**Done quand** : un dev externe peut lire les docs et coder le squelette sans poser de question.

---

## Étape 2 — Squelette applicatif & sécurité by design

**Objectif** : booter le projet avec une base saine, sécurisée, testable.

| Agent             | Rôle dans l'étape                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| 02 Frontend       | Scaffolding Next.js 15, layout, auth UI, design system.                    |
| 03 Backend        | Scaffolding API (Fastify ou FastAPI), DB, migrations, auth middleware.     |
| 04 Security       | Configure headers, CSP, rate limit, validation Zod/Pydantic, secrets.      |
| 05 Tests & QA     | Première suite : 1 unit, 1 intégration, 1 E2E "hello world".               |
| 08 Improvement    | Mini-défi : ajouter un endpoint protégé + test E2E.                        |

**Livrables**
- `apps/web/` (Next.js 15 + Tailwind + shadcn/ui)
- `apps/api/` (Fastify ou FastAPI)
- `packages/shared/` (types/schemas partagés)
- `tests/` (vitest + playwright)
- `.env.example` complet

**Done quand** : `npm run dev` lance front+back+DB en local et la page d'accueil exige une session.

---

## Étape 3 — CI/CD industrialisé

**Objectif** : `main` est toujours déployable, sans action manuelle.

| Agent             | Rôle dans l'étape                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| 06 DevOps         | Workflows GitHub Actions, Dockerfiles, IaC (Terraform si AWS).             |
| 04 Security       | Ajoute gitleaks, osv-scanner, trivy, CodeQL.                               |
| 05 Tests & QA     | Quality gates : couverture min, mutation testing, perf budget bundle.      |
| 08 Improvement    | Mini-défi : casser volontairement le build et corriger en < 10 min.        |

**Livrables**
- `.github/workflows/ci.yml`, `security.yml`, `deploy.yml`
- `Dockerfile` multi-stage + `docker-compose.yml`
- `terraform/` (si cloud) ou config Vercel/Fly
- Politique de release (SemVer + Conventional Commits + release-please)

**Done quand** : un merge sur `main` déploie en staging automatiquement, smoke tests passent.

---

## Étape 4 — Observabilité & SRE

**Objectif** : un incident est détecté en < 5 min et diagnostiqué en < 30 min.

| Agent             | Rôle dans l'étape                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| 07 Observability  | Instrumente OpenTelemetry (logs/metrics/traces), dashboards, alertes.      |
| 06 DevOps         | Branche Grafana Cloud / Datadog / Better Stack, configure PagerDuty/Slack. |
| 04 Security       | Vérifie qu'aucune PII n'est logguée, met en place audit logs.              |
| 08 Improvement    | Mini-défi : créer une alerte SLO + son runbook.                            |

**Livrables**
- `apps/*/src/observability/` (init OTel)
- `dashboards/*.json`
- `alerts/*.yaml`
- `docs/runbooks/*.md`

**Done quand** : un dashboard "Service overview" est ouvert, 1 alerte SLO est armée, 1 runbook existe.

---

## Étape 5 — Amélioration continue & apprentissage

**Objectif** : la boucle se referme — l'app s'améliore et toi aussi, à chaque sprint.

| Agent             | Rôle dans l'étape                                                          |
| ----------------- | -------------------------------------------------------------------------- |
| 08 Improvement    | Cycle hebdo : Top 5 améliorations + mini-défi.                             |
| 01 Architect      | Valide les évolutions structurantes par ADR.                               |
| 05 Tests & QA     | Garde-fou : pas de régression de couverture ni de perf.                    |
| 04 Security       | Audit récurrent (dépendances, configs dérivées).                           |

**Livrables**
- `docs/improvement-log.md` (journal hebdo)
- Issues GitHub priorisées via ICE
- ADRs additionnels au fil de l'eau

**Done quand** : un cycle complet "détecter → prioriser → corriger → mesurer l'impact" a tourné au moins une fois.

---

## Comment activer la roadmap dans Cursor

1. Ouvre un nouveau chat Cursor.
2. Colle le system prompt de `agents/00-orchestrator.md`.
3. Décris ton brief (ex : "je veux un SaaS de gestion de tickets, 100 utilisateurs, déploiement AWS").
4. L'Orchestrator te répond avec le plan et désigne les agents à activer.
5. Pour chaque agent désigné, ouvre un nouveau chat avec son system prompt et l'input préparé par l'Orchestrator.
6. Boucle : à chaque livraison, repasse par `08-improvement` pour la prochaine itération.
