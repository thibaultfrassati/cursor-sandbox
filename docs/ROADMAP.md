# Roadmap — Plateforme web pilotée par agents IA

Roadmap en 5 étapes. Chaque étape liste les **agents mobilisés**, les
**livrables**, et la **definition of done** (DoD). L'ordre est volontairement
incrémental : chaque étape s'appuie sur la précédente.

> Statut actuel : **Étape 1 livrée** (fondations) dans cette PR.

---

## Étape 1 — Fondations & garde-fous ✅ (livré)

**But** : un socle enterprise-grade qui force la qualité dès le premier commit.

- **Agents** : Architecte, Sécurité, Tests/QA, Déploiement, Observabilité.
- **Livrables** :
  - Monorepo pnpm + Next.js 16 / React 19 / TypeScript (`apps/web`).
  - Qualité : ESLint, Prettier, husky + lint-staged.
  - Tests : Vitest (unitaires) + Playwright (e2e).
  - Sécurité : en-têtes OWASP, validation d'env (Zod), `.env.example`,
    `pnpm audit`, Gitleaks, Dependabot, CodeQL.
  - Observabilité : logs structurés (pino), `/api/health`.
  - CI/CD : `ci.yml` (lint/types/tests/build/e2e/sécurité), `deploy.yml`.
- **DoD** : `pnpm lint && pnpm typecheck && pnpm test && pnpm build` au vert.

---

## Étape 2 — Domaine, données & API typée

**But** : modéliser le métier et exposer une API sûre et typée de bout en bout.

- **Agents** : Architecte (modèle/contrats), Sécurité (validation/authz), Tests.
- **Livrables** :
  - ORM (Prisma ou Drizzle) + base Postgres + migrations.
  - Couche API typée (Route Handlers + Zod, ou tRPC) avec validation des
    entrées/sorties.
  - Tests d'intégration sur les routes et l'accès données.
- **DoD** : CRUD d'une entité de référence couvert par des tests d'intégration ;
  schéma migré ; entrées validées côté serveur.

---

## Étape 3 — Authentification & autorisation

**But** : identité robuste et contrôle d'accès au moindre privilège.

- **Agents** : Sécurité (pilote), Architecte, Tests, Revue de code.
- **Livrables** :
  - Auth (Auth.js/NextAuth ou Clerk) : sessions sûres, OAuth, option MFA.
  - RBAC/ABAC : autorisation côté serveur, middleware de protection des routes.
  - Tests e2e des parcours connexion/déconnexion/accès refusé.
- **DoD** : routes protégées vérifiées par tests ; secrets via secret store ;
  threat model documenté.

---

## Étape 4 — Observabilité avancée & performance

**But** : voir et comprendre la prod, optimiser ce qui compte.

- **Agents** : Observabilité (pilote), Déploiement, Tests (perf).
- **Livrables** :
  - OpenTelemetry (traces + métriques), export vers une stack (Prometheus/Grafana
    ou Datadog).
  - Dashboards RED/USE, SLO + alertes actionnables, runbooks.
  - Budgets de perf (Lighthouse CI), cache et optimisations ciblées.
- **DoD** : traces de bout en bout visibles ; alertes testées ; SLO définis.

---

## Étape 5 — Amélioration continue automatisée

**But** : la boucle d'agents propose et applique des améliorations en continu.

- **Agents** : Orchestrateur (pilote) + tous les autres.
- **Livrables** :
  - Job planifié (ou Cloud Agent) qui analyse code/dépendances/incidents et
    ouvre des PR d'amélioration (sécurité, perf, dette).
  - Boucle de feedback : métriques prod → backlog priorisé → PR → CI → deploy.
  - Garde-fous renforcés : seuils de couverture, budgets perf bloquants.
- **DoD** : au moins une amélioration proposée et mergée automatiquement via le
  pipeline, sans régression.

---

## Mapping agents ↔ étapes

| Agent         | É1  | É2  | É3  | É4  | É5  |
| ------------- | --- | --- | --- | --- | --- |
| Orchestrateur |     |     |     |     | ★   |
| Architecte    | ★   | ★   | ✓   |     | ✓   |
| Sécurité      | ★   | ✓   | ★   |     | ✓   |
| Tests / QA    | ★   | ★   | ✓   | ✓   | ✓   |
| Revue de code | ✓   | ✓   | ✓   | ✓   | ✓   |
| Déploiement   | ★   |     |     | ✓   | ✓   |
| Observabilité | ★   |     |     | ★   | ✓   |

★ = pilote de l'étape · ✓ = contributeur
