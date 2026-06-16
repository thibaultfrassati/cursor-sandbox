# AGENTS.md — Conventions de l'espace de travail

> Ce fichier est lu automatiquement par les agents (Cursor, etc.). Il définit la
> stack, les règles de sécurité, de qualité et le mode de collaboration entre agents.
> **Toute modification de code dans ce repo doit respecter ces conventions.**

## 1. Objectif du projet

Construire une application web moderne, sécurisée et en **amélioration continue
automatique**, servant aussi de vitrine technique (CV) orientée grandes entreprises.

## 2. Stack de référence (cible)

| Couche            | Choix par défaut                                  | Pourquoi |
|-------------------|---------------------------------------------------|----------|
| Frontend          | **Next.js (App Router) + React + TypeScript**     | Standard du marché, SSR/SSG/RSC, excellent pour le CV |
| Styling           | **Tailwind CSS** + shadcn/ui                       | Productivité + design system cohérent |
| Backend API       | **Node.js (Next API / NestJS)** + **Python FastAPI** pour l'IA/data | TS partout + Python pour ML/agents |
| Base de données   | **PostgreSQL** + Prisma (TS) / SQLAlchemy (Py)     | Robuste, le plus demandé en entreprise |
| Auth              | **Auth.js (NextAuth)** ou Clerk, OAuth2/OIDC + MFA | Auth robuste sans réinventer la roue |
| Tests             | Vitest + Testing Library (front), Playwright (e2e), pytest (Py) | Couverture multi-niveaux |
| CI/CD             | **GitHub Actions**                                 | Intégré au repo, standard industrie |
| Observabilité     | **pino** (logs JSON), **OpenTelemetry**, Sentry    | Logs structurés + traces + alertes |
| Déploiement       | Vercel (front) / conteneurs Docker + AWS (back)    | Démarrage rapide, scalable |

> Règle : **toujours utiliser les dernières versions stables**. Vérifier via le
> gestionnaire de paquets (`npm`, `pip`) au moment de l'installation, ne jamais
> inventer un numéro de version.

## 3. Sécurité « by design » (non négociable)

Aligné sur l'**OWASP Top 10** :

- **Secrets** : jamais en clair dans le code ni le repo. Variables d'environnement
  + gestionnaire de secrets (Cursor Cloud Secrets / AWS Secrets Manager). `.env`
  toujours dans `.gitignore`. Fournir un `.env.example` sans valeurs.
- **Auth** : OAuth2/OIDC, sessions httpOnly + SameSite, MFA quand possible,
  rotation des tokens, principe du moindre privilège.
- **Transport** : HTTPS partout, HSTS, cookies `Secure`.
- **Entrées** : validation systématique (Zod côté TS, Pydantic côté Py).
- **Injection** : ORM paramétré, jamais de SQL concaténé.
- **Headers** : CSP, X-Frame-Options, X-Content-Type-Options (via `next.config` / Helmet).
- **Dépendances** : audit régulier (`npm audit`, `pip-audit`, Dependabot).

## 4. Qualité de code

- TypeScript en mode `strict`. Python typé + `mypy`.
- Lint + format : ESLint + Prettier (TS), Ruff + Black (Py).
- Pas de commentaires qui paraphrasent le code ; commenter uniquement l'intention non évidente.
- Conventions de commit : **Conventional Commits** (`feat:`, `fix:`, `chore:`…).
- Une PR = un changement logique cohérent. CI verte obligatoire avant merge.

## 5. Observabilité

- Logs **structurés JSON** avec corrélation (request id / trace id).
- Métriques exposées (latence, taux d'erreur, throughput) via OpenTelemetry.
- Alertes sur SLO (ex : taux d'erreur > 1 %, p95 latence > 500 ms).

## 6. Collaboration entre agents

Les agents spécialisés et leurs prompts système réutilisables sont décrits dans
[`docs/agents-architecture.md`](docs/agents-architecture.md). La roadmap produit
par produit est dans [`docs/roadmap.md`](docs/roadmap.md).

Principe d'orchestration : un **Agent Architecte (orchestrateur)** découpe la tâche,
délègue aux agents spécialisés (Frontend, Backend, Sécurité, Tests, CI/CD,
Observabilité), puis l'**Agent Amélioration Continue** propose des optimisations
après chaque livrable.
