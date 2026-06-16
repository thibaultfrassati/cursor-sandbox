# Roadmap — Application web moderne pilotée par des agents IA

> Objectif : construire une application web avec les technologies les plus demandées en entreprise
> (React, Next.js, Node.js, Python, TypeScript), **sécurisée by design**, avec **CI/CD**,
> **observabilité** et **amélioration continue** orchestrée par des agents.

## Stack de référence (proposée)

| Couche | Choix | Pourquoi (1-2 phrases) |
|---|---|---|
| Monorepo | **pnpm + Turborepo** | Standard des grosses boîtes JS/TS : build incrémental, cache, partage de code propre. |
| Frontend | **Next.js (App Router) + React + TypeScript + Tailwind CSS** | Stack web la plus recherchée sur le marché, SSR/SSG/ISR, excellent SEO et DX. |
| API Node | **NestJS** (ou tRPC selon le besoin) | Architecture modulaire « entreprise » (DI, modules), très valorisée sur un CV. |
| Service IA/ML | **Python + FastAPI** | Référence pour exposer des modèles/agents Python avec typage et perfs async. |
| Base de données | **PostgreSQL + Prisma** | DB relationnelle dominante + ORM typé end-to-end. |
| Auth | **Auth.js (NextAuth)** ou **Clerk** | Auth robuste, OAuth/OIDC, sessions sécurisées sans réinventer la roue. |
| CI/CD | **GitHub Actions** | Standard de fait, intégration native PR + matrices de tests. |
| Déploiement | **Vercel** (front) + **AWS (ECS/Fargate)** ou **Docker** (services) | Tu connais AWS : combine simplicité front + maîtrise cloud back. |
| Observabilité | **OpenTelemetry + Sentry + pino (logs structurés)** | Traces/metrics/logs standardisés, alerting et debug en prod. |
| Sécurité | **OWASP Top 10, Dependabot, CodeQL, Snyk, gestion secrets** | Sécurité intégrée à la chaîne, pas en option. |

> ⚠️ Ces choix sont des **valeurs par défaut raisonnables**. Ils seront ajustés selon tes réponses
> aux 3 questions de cadrage (voir `README.md`).

---

## Les 5 étapes

### Étape 1 — Fondations & scaffolding du monorepo
**But :** un monorepo prêt à l'emploi, typé, lintable, buildable, avec une app Next.js + une API + un service Python qui « bootent ».

- Monorepo pnpm + Turborepo (`apps/web`, `apps/api`, `services/ai`, `packages/*`).
- TypeScript strict, ESLint + Prettier, EditorConfig, conventions de commit (Conventional Commits + Commitlint).
- `docker-compose` dev (Postgres, etc.).

**Agents impliqués :** `Agent Architecture` (lead), `Orchestrateur`.

**Livrable :** structure de dossiers + configs racine + apps qui démarrent.
**Prochaine étape :** brancher l'auth et la sécurité.
**Risques :** sur-ingénierie initiale — garder le scaffold minimal mais extensible.

### Étape 2 — Auth & sécurité by design
**But :** authentification robuste + garde-fous OWASP dès le départ.

- Auth.js/Clerk, sessions, RBAC minimal.
- En-têtes de sécurité (CSP, HSTS, etc.), validation d'entrées (Zod), rate limiting, CSRF.
- Gestion des secrets (`.env` + secret manager), jamais de secret en clair dans le repo.

**Agents impliqués :** `Agent Sécurité` (lead), `Agent Architecture`, `Orchestrateur`.

**Livrable :** flux d'auth fonctionnel + checklist OWASP appliquée.
**Prochaine étape :** verrouiller la qualité via CI/CD.
**Risques :** mauvaise config CSP qui casse le front ; secrets accidentellement commités → activer un scanner de secrets.

### Étape 3 — CI/CD & qualité
**But :** chaque PR est testée, lintée, scannée et déployable automatiquement.

- GitHub Actions : lint, typecheck, tests unitaires/intégration, build.
- Tests : Vitest/Jest (unit), Playwright (e2e), Pytest (service Python).
- Sécurité chaîne : Dependabot, CodeQL, audit dépendances.
- Déploiement automatique (preview par PR + prod sur `main`).

**Agents impliqués :** `Agent Tests` + `Agent DevOps/CI-CD` (co-leads), `Agent Sécurité`.

**Livrable :** pipeline vert sur PR + déploiement preview.
**Prochaine étape :** instrumenter l'observabilité.
**Risques :** pipelines lents → cache Turborepo + parallélisation ; flaky e2e.

### Étape 4 — Observabilité
**But :** voir ce qui se passe en prod (logs, metrics, traces, alertes).

- Logs structurés (pino) corrélés par `traceId`.
- OpenTelemetry (traces + metrics), export vers backend (Grafana/Datadog/Sentry).
- Dashboards + alertes (erreurs, latence p95, taux d'échec).

**Agents impliqués :** `Agent Observabilité` (lead), `Agent DevOps`.

**Livrable :** dashboards + alertes branchés.
**Prochaine étape :** activer la boucle d'amélioration continue.
**Risques :** sur-collecte (coût/PII) → échantillonnage + scrubbing des données sensibles.

### Étape 5 — Amélioration continue (boucle agentique)
**But :** les agents proposent et (optionnellement) appliquent des améliorations en continu.

- `Agent Revue & Amélioration` analyse métriques + code + dépendances → ouvre des PR d'optimisation.
- Boucle : observabilité → diagnostic → proposition → PR → CI → revue humaine → merge.
- Mode « proposition uniquement » ou « PR auto » selon ta préférence.

**Agents impliqués :** `Agent Revue & Amélioration` (lead) + tous les autres en support, pilotés par l'`Orchestrateur`.

**Livrable :** rituel automatisé de revue + premières PR d'amélioration.
**Prochaine étape :** itérer sur le produit réel.
**Risques :** PR auto bruyantes → quotas, garde-fous, validation humaine obligatoire sur les changements sensibles.

---

## Vue d'ensemble (Mermaid)

```mermaid
flowchart LR
    A[1. Fondations] --> B[2. Auth & Sécurité]
    B --> C[3. CI/CD & Qualité]
    C --> D[4. Observabilité]
    D --> E[5. Amélioration continue]
    E -. boucle de feedback .-> C
```
