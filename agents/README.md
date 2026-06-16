# 🤖 Architecture d'agents IA — Espace de travail

Ce dossier définit une **équipe d'agents IA** spécialisés, leurs rôles, leur
orchestration et leurs **prompts système réutilisables**. L'objectif : construire
une application web moderne, sécurisée et en amélioration continue, sans réinventer
la roue à chaque tâche.

> Chaque agent est un *rôle* avec un prompt système précis. Tu peux les copier dans
> Cursor (ou tout autre orchestrateur LLM) pour spécialiser le comportement de l'IA.

---

## 🎯 Stack de référence (par défaut)

Choisie pour sa **valeur CV en grande entreprise** et son adéquation avec ton profil
(TypeScript, Java, AWS, Angular, Python). Modifiable à tout moment.

| Couche | Techno | Pourquoi |
|---|---|---|
| Frontend | **Next.js 15 (App Router) + React 19 + TypeScript** | Standard de marché, SSR/RSC, énorme demande emploi |
| UI | **Tailwind CSS + shadcn/ui** | Vélocité + accessibilité + design system cohérent |
| Backend | **Node.js (API Routes / Route Handlers)** + microservice **Python (FastAPI)** pour l'IA/data | Tu capitalises sur TS + Python, séparation des responsabilités |
| Base de données | **PostgreSQL + Prisma** | SQL robuste, typage de bout en bout |
| Auth | **Auth.js (NextAuth v5)** ou **Clerk** | Auth robuste, OAuth/OIDC, sessions sécurisées |
| Tests | **Vitest** (unit) + **Playwright** (e2e) + **pytest** (Python) | Rapide, standard moderne |
| CI/CD | **GitHub Actions** | Intégré au repo, gratuit, ubiquitaire |
| IaC | **Terraform** (cible AWS ECS/Fargate + RDS) | Tu connais AWS, IaC = compétence très recherchée |
| Observabilité | **OpenTelemetry + pino (logs structurés) + Sentry + Prometheus/Grafana** | Standard observabilité de prod |
| Déploiement | **Vercel** (front) + **AWS** (services conteneurisés) | Démarrage rapide + montée en charge maîtrisée |

---

## 👥 Les agents

| # | Agent | Rôle en une phrase | Prompt système |
|---|---|---|---|
| 0 | **Orchestrateur / Tech Lead** | Décompose la demande, distribue aux agents, arbitre et valide | [`00-orchestrateur.md`](./00-orchestrateur.md) |
| 1 | **Architecte** | Conçoit la structure, les conventions, les choix techniques | [`01-architecte.md`](./01-architecte.md) |
| 2 | **Sécurité** | Applique OWASP Top 10, secrets, auth, durcissement | [`02-securite.md`](./02-securite.md) |
| 3 | **Tests / QA** | Couvre le code (unit, intégration, e2e), garde-fous qualité | [`03-tests-qa.md`](./03-tests-qa.md) |
| 4 | **CI/CD / DevOps** | Pipelines, lint, build, déploiement automatique, IaC | [`04-cicd-devops.md`](./04-cicd-devops.md) |
| 5 | **Observabilité** | Logs structurés, métriques, traces, alertes | [`05-observabilite.md`](./05-observabilite.md) |

---

## 🔄 Comment ils s'orchestrent

```mermaid
flowchart TD
    U[👤 Toi / Demande] --> O[0 · Orchestrateur / Tech Lead]
    O -->|conception| A[1 · Architecte]
    A --> O
    O -->|implémentation + revue sécu| S[2 · Sécurité]
    O -->|couverture de tests| T[3 · Tests / QA]
    O -->|automatisation| C[4 · CI/CD / DevOps]
    O -->|instrumentation| Ob[5 · Observabilité]
    S --> O
    T --> O
    C --> O
    Ob --> O
    O -->|livrable + revue| U
```

**Boucle de travail standard (pour chaque tâche) :**

1. **Orchestrateur** lit la demande, la découpe en sous-tâches et choisit les agents.
2. **Architecte** propose/valide la structure et les choix avant d'écrire du code.
3. Implémentation, puis revue croisée **Sécurité** + **Tests**.
4. **CI/CD** branche l'automatisation (lint, tests, build, déploiement).
5. **Observabilité** instrumente (logs/métriques/alertes).
6. **Orchestrateur** consolide le livrable + propose **améliorations** et un **mini-défi**.

---

## 📦 Format de livrable imposé (tous les agents)

Chaque réponse d'agent doit fournir :

1. **Le fichier / code directement utilisable**
2. **Pourquoi ce choix** (1-2 phrases)
3. **Prochaine étape recommandée**
4. **Risques / points de vigilance**
5. **Mini-défi** pour consolider (mode apprentissage actif)

---

## 🗺️ Roadmap en 5 étapes

Voir [`ROADMAP.md`](./ROADMAP.md).
