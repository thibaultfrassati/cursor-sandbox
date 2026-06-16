# Stack & Architecture recommandées

> Objectif : une stack **employable** (très demandée en grande entreprise), **moderne**, **sécurisée by design** et **automatiquement améliorable**.

## 1. Stack cible (recommandation)

| Couche | Choix | Pourquoi ce choix (1-2 phrases) |
|---|---|---|
| Frontend / Fullstack | **Next.js 15 (App Router) + React 19 + TypeScript 5** | Standard de facto en entreprise pour le SSR/RSC ; excellent pour le CV (très demandé). |
| UI | **Tailwind CSS v4 + shadcn/ui** | Productivité élevée, design system maintenable, zéro CSS mort. |
| Backend API | **Node.js 22 LTS** (via Next Route Handlers / **NestJS** si API dédiée) | NestJS apporte une architecture modulaire « entreprise » (DI, modules) valorisée sur un CV. |
| Base de données | **PostgreSQL 16 + Prisma ORM** | Postgres = référence relationnelle ; Prisma = typage bout-en-bout et migrations versionnées. |
| Auth | **Auth.js (NextAuth v5)** ou **Clerk** | Auth robuste, sessions sécurisées, OAuth/OIDC sans réinventer la roue. |
| Service IA / Data | **Python 3.12 + FastAPI** (microservice séparé) | Écosystème IA/ML incontournable ; isolé du frontend pour scalabilité indépendante. |
| Tests | **Vitest + Testing Library + Playwright** | Unitaire rapide + E2E fiable, standards actuels. |
| Qualité | **ESLint 9 (flat config) + Prettier + TypeScript strict** | Garde-fous automatiques dès le commit. |
| CI/CD | **GitHub Actions** | Intégré au repo, gratuit pour l'open source, ultra répandu en entreprise. |
| Conteneurisation | **Docker + docker-compose** | Environnements reproductibles dev/prod. |
| Déploiement | **Vercel** (front) + **Fly.io/Render/AWS** (services) | Vercel = DX optimale Next.js ; AWS = compétence CV majeure. |
| Observabilité | **OpenTelemetry + Sentry + pino (logs JSON)** | Traces/erreurs/logs structurés standardisés. |
| Secrets | **Variables d'env + GitHub OIDC + (Doppler/Vault)** | Jamais de secret en clair dans le repo. |

## 2. Schéma d'architecture (vue logique)

```
┌─────────────────────────────────────────────────────────────┐
│                        Utilisateur                            │
└───────────────────────────────┬─────────────────────────────┘
                                 │ HTTPS
                  ┌──────────────▼───────────────┐
                  │   Next.js 15 (App Router)     │  ← Frontend + BFF
                  │   React 19 / RSC / Tailwind   │
                  └───────┬───────────────┬───────┘
                          │               │
              Route Handlers / API    Auth.js (OIDC)
                          │               │
        ┌─────────────────▼──┐     ┌──────▼──────────┐
        │  API NestJS (Node) │     │  Service IA      │
        │  Domain / Services │     │  FastAPI (Python)│
        └─────────┬──────────┘     └──────┬──────────┘
                  │                        │
            ┌─────▼─────┐            ┌──────▼──────┐
            │ Prisma    │            │ Vector DB / │
            │ PostgreSQL│            │ LLM provider│
            └───────────┘            └─────────────┘

      Transverse : OpenTelemetry · Sentry · pino logs · CI/CD GitHub Actions
```

## 3. Principes directeurs

- **Sécurité by design (OWASP Top 10)** : validation d'entrée (Zod), en-têtes sécurisés (CSP, HSTS), rate limiting, auth/authz centralisées, secrets hors du code, dépendances auditées (`npm audit`, Dependabot).
- **CI/CD dès le jour 1** : lint + typecheck + tests + scan de sécurité sur chaque PR ; déploiement automatique sur merge.
- **Observabilité** : logs JSON corrélés (trace_id), métriques, alertes Sentry.
- **Amélioration continue** : chaque livrable se termine par une liste d'optimisations + un mini-défi d'apprentissage.

## Prochaine étape recommandée
Valider la stack ci-dessus (ou ajuster selon tes réponses aux 3 questions de cadrage), puis lancer l'**Agent Architecte** pour générer le monorepo initial.

## Risques / points de vigilance
- Ne pas sur-architecturer : démarrer en **monolithe modulaire Next.js**, extraire NestJS/FastAPI seulement quand le besoin réel apparaît.
- React 19 / Next 15 / Tailwind v4 sont récents : vérifier la compatibilité des libs tierces avant adoption.
