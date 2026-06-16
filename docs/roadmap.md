# Roadmap — 5 étapes pour une web app moderne pilotée par agents

Chaque étape précise : l'objectif, les agents mobilisés, les livrables et la
quality gate à franchir avant de passer à la suivante.

---

## Étape 1 — Fondations & cadrage

**Objectif** : poser les conventions, l'architecture d'agents et le squelette du repo.

- **Agents** : Architecte (orchestrateur), Amélioration Continue.
- **Livrables** :
  - `AGENTS.md`, `docs/agents-architecture.md`, prompts système (`docs/agents/`).
  - Choix de stack figés (ADR), `.env.example`, `.gitignore`.
- **Quality gate** : conventions validées, stack confirmée par tes réponses de cadrage.

---

## Étape 2 — Scaffold applicatif (frontend + backend)

**Objectif** : générer une app Next.js + API qui démarre, typée et lintée.

- **Agents** : Frontend, Backend/API, Architecte.
- **Livrables** :
  - App Next.js (App Router, TS strict, Tailwind, shadcn/ui).
  - API (Next API routes ou NestJS) + couche données (Prisma + PostgreSQL).
  - Types/contrats partagés, validation Zod, page de santé `/healthz`.
- **Quality gate** : `dev` qui tourne, lint OK, build OK.

---

## Étape 3 — Sécurité & authentification

**Objectif** : auth robuste + durcissement OWASP avant toute donnée réelle.

- **Agents** : Sécurité, Backend/API, Frontend.
- **Livrables** :
  - Auth.js/Clerk (OAuth2/OIDC), sessions httpOnly+SameSite, MFA si possible.
  - Headers de sécurité (CSP, HSTS), CORS strict, rate limiting.
  - Gestion des secrets (env + secret manager), `pip-audit`/`npm audit`.
- **Quality gate** : rapport Agent Sécurité « OK », aucun secret en clair.

---

## Étape 4 — Tests & CI/CD

**Objectif** : automatiser qualité et déploiement dès le départ.

- **Agents** : Tests/QA, CI/CD & Déploiement.
- **Livrables** :
  - Suites Vitest/Testing Library + Playwright (e2e) + pytest si Python.
  - Pipeline GitHub Actions : lint → test → audit → build → deploy preview.
  - Déploiement auto (preview par PR, prod sur merge), Dockerfile multi-stage.
- **Quality gate** : CI verte, couverture ≥ seuil, preview déployée.

---

## Étape 5 — Observabilité & amélioration continue

**Objectif** : rendre l'app mesurable et enclencher la boucle d'optimisation.

- **Agents** : Observabilité, Amélioration Continue.
- **Livrables** :
  - Logs JSON (pino/structlog), traces OpenTelemetry, Sentry.
  - Dashboards (latence, erreurs, throughput) + alertes sur SLO.
  - Rapport d'optimisations priorisées après chaque livrable + mini-défis.
- **Quality gate** : alertes actionnables en place, premier rapport d'amélioration produit.

---

## Boucle d'amélioration continue (transverse)

Après **chaque** étape, l'Agent Amélioration Continue produit 3 à 5 optimisations
(matrice impact × effort) et un mini-défi d'apprentissage. Ces éléments sont
réinjectés à l'Architecte pour la planification de la suite.
