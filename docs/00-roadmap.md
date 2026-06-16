# Roadmap en 5 étapes (avec agents)

Chaque étape liste : objectif, agents mobilisés, livrables, et critère de sortie (« Definition of Done »).

---

## Étape 1 — Cadrage & Architecture
**Objectif :** transformer l'idée en architecture exécutable et en squelette de projet.

- **Agents :** `Orchestrateur`, `Architecte`
- **Livrables :**
  - Monorepo initialisé (pnpm workspaces) : `apps/web` (Next.js), `apps/api` (NestJS), `services/ai` (FastAPI)
  - `docs/architecture.md`, ADRs (Architecture Decision Records)
  - Conventions de code, `.editorconfig`, config TS strict
- **DoD :** `pnpm install` + `pnpm dev` démarrent l'app sans erreur.

---

## Étape 2 — Fondations & Sécurité
**Objectif :** poser les bases sécurisées avant d'écrire la moindre feature.

- **Agents :** `Sécurité`, `Backend`
- **Livrables :**
  - Auth (Auth.js v5) + RBAC minimal
  - Validation Zod, en-têtes sécurisés (CSP/HSTS), rate limiting
  - Gestion des secrets (`.env.example`, OIDC), `npm audit` + Dependabot
  - Schéma Prisma + 1ère migration PostgreSQL
- **DoD :** un utilisateur peut s'inscrire/se connecter ; scan OWASP de base au vert.

---

## Étape 3 — Développement Produit
**Objectif :** livrer la première fonctionnalité métier de bout en bout.

- **Agents :** `Frontend`, `Backend`
- **Livrables :**
  - Feature verticale (UI → API → DB) avec composants shadcn/ui
  - Couche API typée (tRPC ou REST + OpenAPI), état/serveur (TanStack Query)
  - Service IA (FastAPI) branché si pertinent
- **DoD :** parcours utilisateur complet fonctionnel + typé bout-en-bout.

---

## Étape 4 — Qualité & CI/CD
**Objectif :** automatiser la garantie de qualité et le déploiement.

- **Agents :** `Tests-QA`, `DevOps-CICD`
- **Livrables :**
  - Tests unitaires (Vitest), E2E (Playwright), couverture minimale gardée
  - Pipeline GitHub Actions : lint → typecheck → test → build → scan sécurité → deploy
  - Dockerfile + docker-compose, déploiement preview par PR
- **DoD :** chaque PR est validée automatiquement ; merge = déploiement auto.

---

## Étape 5 — Observabilité & Amélioration continue
**Objectif :** voir ce qui se passe en prod et s'améliorer en boucle.

- **Agents :** `Observabilité`, `Amélioration-Continue`
- **Livrables :**
  - Logs JSON (pino), traces OpenTelemetry, erreurs Sentry, dashboard + alertes
  - Boucle d'amélioration : audit perfs (Lighthouse), audit deps, backlog d'optimisations
  - Rituels : rapport hebdo automatisé des métriques clés
- **DoD :** incident visible < 5 min ; backlog d'optimisations alimenté automatiquement.

---

## Vue d'ensemble de l'orchestration

```
Orchestrateur
   ├─ Étape 1 → Architecte
   ├─ Étape 2 → Sécurité  ⇄  Backend
   ├─ Étape 3 → Frontend  ⇄  Backend
   ├─ Étape 4 → Tests-QA  ⇄  DevOps-CICD
   └─ Étape 5 → Observabilité → Amélioration-Continue ↺ (reboucle vers Étape 3)
```

Voir `agents/README.md` pour le détail de l'orchestration et les prompts système.
