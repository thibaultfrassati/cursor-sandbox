# 🗺️ Roadmap en 5 étapes

Chaque étape précise : objectif, agents mobilisés, livrables, et critère de fin (« Definition of Done »).

---

## Étape 1 — Cadrage & fondations

**Objectif :** mettre en place le socle propre du projet (monorepo, conventions, qualité de base).

- **Agents :** Orchestrateur + Architecte
- **Livrables :**
  - Structure monorepo (ex. `apps/web`, `apps/api`, `packages/`)
  - Conventions : ESLint + Prettier + EditorConfig + commitlint (Conventional Commits)
  - `.env.example`, gestion des secrets documentée
  - README de démarrage
- **DoD :** `pnpm install && pnpm lint` passe ; structure validée.

---

## Étape 2 — Cœur applicatif (frontend + backend + DB + auth)

**Objectif :** une première fonctionnalité de bout en bout, sécurisée.

- **Agents :** Architecte + Sécurité
- **Livrables :**
  - App Next.js (App Router) + page protégée
  - API (Route Handlers / FastAPI) + modèle Prisma + migration
  - Auth.js (OAuth/OIDC), sessions, RBAC minimal
  - Validation des entrées (Zod), headers de sécurité, CSRF
- **DoD :** un parcours utilisateur authentifié fonctionne en local.

---

## Étape 3 — Qualité & tests

**Objectif :** filet de sécurité automatisé contre les régressions.

- **Agents :** Tests/QA + Sécurité
- **Livrables :**
  - Tests unitaires (Vitest / pytest), intégration, e2e (Playwright)
  - Couverture mesurée + seuil minimal
  - Tests de sécurité de base (auth, autorisation, validation)
- **DoD :** `pnpm test` vert, couverture ≥ seuil défini.

---

## Étape 4 — CI/CD & déploiement

**Objectif :** chaque push est testé, et `main` se déploie automatiquement.

- **Agents :** CI/CD/DevOps + Sécurité
- **Livrables :**
  - GitHub Actions : lint → tests → build → scan sécurité (Trivy/CodeQL) → deploy
  - Environnements (preview / staging / prod)
  - IaC Terraform (AWS) + secrets via OIDC GitHub→AWS (pas de clés en dur)
- **DoD :** pipeline vert de bout en bout + déploiement automatique d'une preview.

---

## Étape 5 — Observabilité & amélioration continue

**Objectif :** voir ce qui se passe en prod et s'améliorer en boucle.

- **Agents :** Observabilité + Orchestrateur
- **Livrables :**
  - Logs structurés (pino), traces OpenTelemetry, métriques Prometheus
  - Dashboards Grafana + alertes (erreurs, latence, saturation)
  - Sentry (erreurs front/back) + budget d'erreur (SLO)
  - Rituel d'amélioration continue (revue hebdo des métriques → backlog d'optimisations)
- **DoD :** une erreur en prod déclenche une alerte traçable jusqu'au log.

---

### Suivi de progression

- [ ] Étape 1 — Cadrage & fondations
- [ ] Étape 2 — Cœur applicatif
- [ ] Étape 3 — Qualité & tests
- [ ] Étape 4 — CI/CD & déploiement
- [ ] Étape 5 — Observabilité & amélioration continue
