# Roadmap — 5 étapes pour construire et opérer l'application

Chaque étape liste : **objectif**, **agents impliqués**, **livrables**, **definition of done (DoD)**, **risques**, **mini-défi d'apprentissage**.

---

## Étape 1 — Bootstrap & Fondations

**Objectif** : avoir un squelette d'application Next.js 15 + TS strict + DB + Docker, qui compile, démarre, est linté et formaté.

- **Agents** : `01-architect`, `04-devops`
- **Livrables** (déjà fournis dans ce repo) :
  - `apps/web/` (Next.js 15 App Router, TS strict)
  - `package.json` racine + `pnpm-workspace.yaml`
  - `Dockerfile` multi-stage + `docker-compose.yml` (Postgres 16)
  - `.editorconfig`, `.nvmrc`, ESLint flat config, Prettier
  - `docs/ARCHITECTURE.md` + ADR initial
- **DoD** :
  - `pnpm install && pnpm --filter web build` passe en local
  - `docker compose up -d db` démarre Postgres
  - `GET /api/health` renvoie 200
- **Risques** : verrouillage des versions, dérive entre `node_modules` et `pnpm-lock.yaml`. Toujours commiter le lockfile.
- **Mini-défi 🎯** : ajoute une page `/about` qui affiche le commit SHA (`process.env.GIT_SHA`) et la version de Node. Bonus : injecte le SHA via build args Docker.

---

## Étape 2 — Sécurité by design

**Objectif** : auth fonctionnelle, secrets gérés, OWASP Top 10 mitigé sur les bases.

- **Agents** : `02-security`, `01-architect`
- **Livrables à produire** :
  - Auth.js v5 avec provider OAuth (GitHub) + provider Credentials hashé Argon2
  - Middleware Next.js : CSP, HSTS, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
  - Validation systématique des entrées via Zod (`zodResolver`, `zod.parse` côté API)
  - `app/api/*` protégé par helper `requireSession()`
  - Rate-limit (Upstash Ratelimit ou `@upstash/redis`) sur routes sensibles
  - Secret management : `.env.example` exhaustif, validation Zod au boot, refus de démarrer si manquant (déjà câblé dans `src/lib/env.ts`)
  - Workflow GitHub Actions `dependency-review.yml` + `codeql.yml` (déjà fournis)
- **DoD** :
  - Tentative de login bruteforce bloquée après N requêtes
  - `npm audit --omit=dev` sans CVE _high_/_critical_
  - Headers vérifiés sur `securityheaders.com` (score ≥ A)
- **Risques** : CSP trop stricte casse Next.js (inline scripts) — utiliser `nonce` via middleware.
- **Mini-défi 🎯** : implémente la rotation d'un `NEXTAUTH_SECRET` sans déconnecter les utilisateurs (indice : JWE + clés multiples).

---

## Étape 3 — Qualité, tests, CI/CD

**Objectif** : pipeline complet, couverture ≥ 80% sur le code métier, déploiement automatique sur preview env.

- **Agents** : `03-testing`, `04-devops`
- **Livrables à produire** :
  - Vitest configuré (jsdom + node), exemples de tests unitaires (lib/) et d'API routes
  - Playwright e2e : flow login + page protégée
  - Couverture exportée (`coverage/lcov.info`), seuil échec si < 80%
  - GitHub Actions `ci.yml` (déjà fourni) : `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, cache pnpm
  - Pre-commit Husky : `lint-staged` (eslint --fix, prettier --write)
  - Déploiement automatique sur **Vercel** (ou Fly.io) en preview par PR — workflow à activer avec secret `VERCEL_TOKEN`
- **DoD** :
  - PR ouverte = checks verts requis pour merge
  - Aucun `any` non justifié (`eslint-plugin-@typescript-eslint`)
- **Risques** : flakiness e2e (réseau, DB) — utiliser des fixtures déterministes et un Postgres éphémère.
- **Mini-défi 🎯** : ajoute un job CI qui poste un commentaire sur la PR avec le delta de couverture (utilise `davelosert/vitest-coverage-report-action`).

---

## Étape 4 — Observabilité & Production-ready

**Objectif** : visibilité totale en prod (logs, métriques, traces), alertes utiles, SLO définis.

- **Agents** : `05-observability`, `04-devops`
- **Livrables à produire** :
  - Logger structuré Pino (déjà câblé dans `src/lib/logger.ts`) + corrélation `request-id`
  - OpenTelemetry SDK Node (`@vercel/otel` si Vercel, ou OTEL Collector sinon) → export OTLP vers Grafana Cloud / Tempo / Honeycomb
  - Métriques RED (Rate, Errors, Duration) sur les routes API
  - Endpoint `GET /api/health` (liveness, déjà fait) + `GET /api/ready` (readiness DB)
  - Dashboard Grafana (JSON exporté dans `ops/grafana/`)
  - Alertes : taux d'erreur 5xx > 1% sur 5 min, p95 latence > 500 ms
- **DoD** :
  - Tout log de prod est JSON, contient `requestId`, `userId` (si auth)
  - Une trace traverse Frontend → API → DB
- **Risques** : cardinalité élevée des labels Prometheus → coût. Toujours capper.
- **Mini-défi 🎯** : crée un middleware qui propage `traceparent` (W3C) entre client et server, et vérifie la corrélation dans Honeycomb/Tempo.

---

## Étape 5 — Amélioration continue automatique

**Objectif** : la codebase s'améliore _seule_ via une boucle d'agents (Cursor Background Agents + GitHub Actions).

- **Agents** : `06-continuous-improvement`, `00-orchestrator`
- **Livrables à produire** :
  - Cron GitHub Actions hebdo qui :
    1. Met à jour les deps mineures (Renovate ou `npm-check-updates`)
    2. Lance `06-continuous-improvement` (via Cursor CLI / API) sur le diff pour proposer refactors
    3. Ouvre une PR avec le rapport et les patchs
  - Bot de revue : `bugbot`-style review automatique sur chaque PR (déjà disponible dans Cursor)
  - Tableau de bord `docs/IMPROVEMENTS.md` auto-généré (changelog des optimisations)
  - Politique : toute PR de l'agent doit être verte CI **et** validée humainement (pas d'auto-merge)
- **DoD** :
  - 1 PR d'amélioration par semaine sans intervention humaine, mergeable
  - Aucune régression de couverture ni de perf (mesure Lighthouse CI)
- **Risques** : agents qui "réinventent" la roue → toujours fournir le `ARCHITECTURE.md` comme contexte ; cadrer le scope dans le prompt.
- **Mini-défi 🎯** : écris un script `scripts/agent-runner.ts` qui prend un prompt + un agent, fait tourner le diff, et génère un rapport Markdown. Boucle complète en local d'abord, puis en CI.

---

## Tableau récapitulatif

| Étape                     | Agents principaux | Outcome mesurable                       |
| ------------------------- | ----------------- | --------------------------------------- |
| 1 — Bootstrap             | 01, 04            | `pnpm build` ✅, `/api/health` ✅       |
| 2 — Sécurité              | 02, 01            | Auth ✅, score headers A, 0 CVE high    |
| 3 — Qualité               | 03, 04            | Coverage ≥ 80%, CI verte obligatoire    |
| 4 — Observabilité         | 05, 04            | Logs JSON + traces e2e, alertes actives |
| 5 — Amélioration continue | 06, 00            | PR auto hebdo, 0 régression             |
