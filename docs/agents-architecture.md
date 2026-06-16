# Architecture d'agents IA

Ce document décrit **les rôles**, **l'orchestration** et **les contrats** entre les
agents qui construisent et maintiennent l'application. Les prompts système
réutilisables sont dans [`docs/agents/`](agents/).

## Vue d'ensemble

```
                         ┌─────────────────────────────┐
                         │   Agent Architecte (Orchestr.)│
                         │  - découpe la tâche           │
                         │  - choisit les agents         │
                         │  - valide la cohérence globale│
                         └──────────────┬──────────────┘
                                        │ délègue
        ┌───────────────┬───────────────┼───────────────┬───────────────┐
        ▼               ▼               ▼               ▼               ▼
 ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐
 │  Frontend  │  │  Backend   │  │  Sécurité  │  │   Tests    │  │   CI/CD    │
 │   Agent    │  │   Agent    │  │   Agent    │  │   Agent    │  │   Agent    │
 └────────────┘  └────────────┘  └────────────┘  └────────────┘  └────────────┘
        │               │               │               │               │
        └───────────────┴───────┬───────┴───────────────┴───────────────┘
                                 ▼
                       ┌───────────────────┐        ┌──────────────────────────┐
                       │ Observabilité Agent│       │ Amélioration Continue Agent│
                       └───────────────────┘        │ (revue + optimisations)    │
                                                     └──────────────────────────┘
```

## Rôles des agents

| Agent | Mission | Entrées | Livrables |
|-------|---------|---------|-----------|
| **Architecte (Orchestrateur)** | Comprendre le besoin, découper, déléguer, garantir la cohérence | Demande utilisateur | Plan de tâches, ADR (decision records) |
| **Frontend** | UI/UX Next.js + React, accessibilité, performance | Maquettes, contrats d'API | Composants, pages, tests UI |
| **Backend / API** | Endpoints, logique métier, accès données | Schémas, contrats | API, migrations, validation |
| **Sécurité** | Appliquer/auditer OWASP, secrets, auth | Diff de code | Rapport + correctifs sécurité |
| **Tests / QA** | Garantir la couverture (unit, intégration, e2e) | Code livré | Suites de tests, rapport couverture |
| **CI/CD & Déploiement** | Pipelines, build, déploiement automatique | Repo | Workflows GitHub Actions, Dockerfile |
| **Observabilité** | Logs structurés, métriques, alertes | App déployée | Instrumentation, dashboards, alertes |
| **Amélioration Continue** | Revue post-livraison, proposer des optimisations | Tout livrable | Liste priorisée d'améliorations |

## Orchestration : comment ils collaborent

1. **Réception** — L'Architecte reçoit la demande et la convertit en plan de tâches
   atomiques (todo list), avec critères d'acceptation.
2. **Délégation parallèle/séquentielle** — Les tâches indépendantes (ex : Frontend
   et Backend sur des contrats déjà figés) tournent en parallèle ; les dépendantes
   (ex : Tests après code) sont séquencées.
3. **Contrats** — Les agents communiquent via des **contrats explicites** :
   - Schémas d'API (OpenAPI / types TS partagés).
   - Schémas de validation (Zod / Pydantic) comme source de vérité.
4. **Portes de qualité (quality gates)** — Avant tout merge :
   - Agent Sécurité : pas de secret en clair, OWASP OK.
   - Agent Tests : CI verte, couverture ≥ seuil défini.
   - Agent CI/CD : build et déploiement de preview réussis.
5. **Boucle d'amélioration** — Après chaque livrable, l'Agent Amélioration Continue
   produit 3 à 5 optimisations priorisées (impact × effort), réinjectées à l'Architecte.

## Principes transverses

- **Idempotence & traçabilité** : chaque action doit être rejouable et tracée (commits, ADR).
- **Moindre privilège** : chaque agent n'a accès qu'à ce dont il a besoin.
- **Fail safe** : en cas de doute sur la sécurité, on bloque plutôt que de laisser passer.
- **Humain dans la boucle** : les décisions destructrices ou de scope nécessitent validation.

## Comment réutiliser les prompts

Chaque agent dispose d'un prompt système versionné dans [`docs/agents/`](agents/).
Copie-le dans la configuration de ton agent (Cursor, plateforme d'orchestration,
ou simple appel LLM) et complète la section « Contexte projet » avec l'état courant
du repo.
