# Atelier multi-agents pour app web moderne

Espace de travail bootstrap pour construire une application web moderne, sécurisée, déployée et en **amélioration continue**, pilotée par **9 agents IA spécialisés**.

Stack cible par défaut : **Next.js 15 + TypeScript + Fastify (ou FastAPI) + PostgreSQL + Prisma + Auth.js + OpenTelemetry + GitHub Actions**.

---

## TL;DR — Démarrer en 4 commandes

```bash
git clone <ce-repo> && cd <ce-repo>
bash scripts/bootstrap.sh my-app   # scaffold monorepo (Next.js + Fastify + Prisma + Docker)
pnpm install && pnpm db:up && pnpm db:migrate --name init
pnpm dev
```

Puis : ouvre Cursor → nouveau chat → colle le system prompt de [`agents/00-orchestrator.md`](./agents/00-orchestrator.md) → décris ton brief.

---

## Structure du repo

```text
.
├── agents/                  # System prompts des 9 agents (réutilisables tels quels)
│   ├── README.md            # Vue d'ensemble + diagramme d'orchestration
│   ├── 00-orchestrator.md
│   ├── 01-architect.md
│   ├── 02-frontend.md
│   ├── 03-backend.md
│   ├── 04-security.md
│   ├── 05-tests-qa.md
│   ├── 06-devops-cicd.md
│   ├── 07-observability.md
│   └── 08-improvement.md
├── docs/
│   ├── architecture.md      # Vue C4 + choix de stack justifiés
│   ├── security-checklist.md # OWASP Top 10 opérationnelle
│   ├── observability.md     # Logs / metrics / traces / alertes
│   └── adr/ADR-template.md  # Template Architecture Decision Record
├── .github/
│   ├── workflows/
│   │   ├── ci.yml           # lint, typecheck, tests, build
│   │   ├── security.yml     # gitleaks, osv-scanner, trivy, CodeQL
│   │   └── deploy.yml       # staging → smoke → prod
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
├── scripts/
│   ├── bootstrap.sh         # Scaffold Next.js + Fastify + Prisma + Docker
│   └── new-agent.sh         # Crée un nouveau system prompt agent
├── ROADMAP.md               # 5 étapes pour passer de zéro à prod
├── .env.example
├── .editorconfig
├── .gitignore
└── .nvmrc
```

---

## Les 9 agents en un coup d'œil

| # | Agent             | Mission                                                              |
| - | ----------------- | -------------------------------------------------------------------- |
| 0 | Orchestrator      | Décompose le brief, route, consolide                                  |
| 1 | Architect         | ADR, schémas C4, contrats d'API, modèle de données                    |
| 2 | Frontend          | Next.js 15, RSC, Tailwind, shadcn, a11y AA                            |
| 3 | Backend           | Fastify/FastAPI, services en couches, validation Zod/Pydantic         |
| 4 | Security          | OWASP Top 10, secrets, headers, threat modeling                       |
| 5 | Tests & QA        | Vitest/pytest + testcontainers + Playwright, couverture ≥ 80/70       |
| 6 | DevOps / CI-CD    | GitHub Actions, Docker multi-stage, IaC, OIDC, rollback ≤ 2 min       |
| 7 | Observability     | OpenTelemetry, RED+USE, dashboards, alertes SLO + runbooks            |
| 8 | Improvement       | Top 5 hebdo (ICE) + mini-défi pédagogique                             |

Voir [`agents/README.md`](./agents/README.md) pour le diagramme d'orchestration et la matrice RACI.

---

## Roadmap

5 étapes détaillées dans [`ROADMAP.md`](./ROADMAP.md) :

1. **Cadrage & Architecture** — ADR, C4, modèle de données, threat model initial.
2. **Squelette applicatif & sécurité by design** — Next.js + API + auth + 1er test E2E.
3. **CI/CD industrialisé** — GitHub Actions complet, Docker, IaC, gates de qualité.
4. **Observabilité & SRE** — OpenTelemetry, dashboards, alertes SLO, runbooks.
5. **Amélioration continue** — boucle hebdo Improvement + mini-défis d'apprentissage.

---

## Conventions

- **Commits** : [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, …).
- **Branches** : `feat/<slug>`, `fix/<slug>`, `chore/<slug>`. `main` toujours déployable.
- **PR** : passer le template `.github/PULL_REQUEST_TEMPLATE.md` (checklist agents).
- **ADR** : tout choix structurant → un fichier dans `docs/adr/`.
- **Tests** : pas de merge sans test ajouté (ou justification écrite).
- **Sécurité** : checklist OWASP cochée à 100 % avant prod.

---

## Apprentissage continu

À chaque livrable, l'agent `08-improvement` te propose **un mini-défi** (≤ 1 h) pour consolider une notion. Tu peux aussi déclencher manuellement le cycle :

> Ouvre un chat Cursor → colle [`agents/08-improvement.md`](./agents/08-improvement.md) → "Analyse les 7 derniers jours".

---

## Licence

À définir (MIT recommandé pour ton portfolio).
