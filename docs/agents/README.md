# Architecture de l'équipe d'agents IA

Ce dossier décrit l'équipe d'agents qui construit, sécurise, teste, déploie et
améliore en continu la plateforme. Chaque agent a un **rôle unique**, des
**entrées/sorties claires**, et un **prompt système réutilisable**
(voir `prompts/`).

## Principe directeur

> Un agent = une responsabilité. L'**orchestrateur** décompose une demande en
> tâches, délègue à l'agent spécialisé, puis agrège et valide les résultats via
> les **garde-fous** (CI : lint, types, tests, sécurité).

Pourquoi ce découpage : il reflète l'organisation d'une équipe d'ingénierie
réelle (séparation des préoccupations), rend chaque étape auditable, et permet
de remplacer/améliorer un agent sans casser les autres.

## Vue d'ensemble

```mermaid
flowchart TD
    U[Utilisateur / Issue / PR] --> O[Agent Orchestrateur]
    O --> A[Agent Architecte]
    O --> S[Agent Sécurité]
    O --> T[Agent Tests / QA]
    O --> D[Agent Déploiement]
    O --> Ob[Agent Observabilité]
    O --> R[Agent Revue de code]

    A --> CI{{Garde-fous CI<br/>lint · types · tests · audit}}
    S --> CI
    T --> CI
    R --> CI
    CI -->|vert| D
    CI -->|rouge| O
    D --> Ob
    Ob -->|métriques & incidents| O
```

## Les agents

| Agent             | Rôle (1 ligne)                                                          | Entrées                     | Sorties                                       |
| ----------------- | ----------------------------------------------------------------------- | --------------------------- | --------------------------------------------- |
| **Orchestrateur** | Décompose la demande, délègue, agrège, décide.                          | Demande utilisateur / issue | Plan de tâches, assignations, décision finale |
| **Architecte**    | Choix techniques, structure du code, contrats d'API.                    | Besoin fonctionnel          | ADR, schéma, squelette de code                |
| **Sécurité**      | Applique OWASP, gère secrets, durcit la config, audite les dépendances. | Diff / config / dépendances | Findings, correctifs, politiques              |
| **Tests / QA**    | Écrit et maintient tests unitaires + e2e, vise la couverture utile.     | Code / specs                | Tests, rapport de couverture                  |
| **Revue de code** | Relit les PR (lisibilité, bugs, perfs, conventions).                    | Diff de PR                  | Commentaires, verdict approuver/bloquer       |
| **Déploiement**   | Pipeline CI/CD, environnements, rollback.                               | Build validé                | Release, statut de déploiement                |
| **Observabilité** | Logs structurés, métriques, traces, alertes, SLO.                       | Application en prod         | Dashboards, alertes, post-mortems             |

## Orchestration : comment ils collaborent

1. **Réception** — l'orchestrateur reçoit une demande (feature, bug, refactor).
2. **Planification** — il produit un plan de tâches et choisit les agents.
3. **Exécution parallèle/séquentielle** — Architecte → (Code) → Tests &
   Sécurité en parallèle → Revue de code.
4. **Garde-fous** — la CI exécute lint, typecheck, tests, audit, SAST. Rien ne
   passe sans le feu vert (voir `.github/workflows/ci.yml`).
5. **Déploiement** — si vert, l'agent Déploiement publie.
6. **Observation** — l'agent Observabilité surveille ; tout incident remonte à
   l'orchestrateur, qui ouvre une boucle d'**amélioration continue**.

## Boucle d'amélioration continue

```mermaid
flowchart LR
    Mesurer --> Détecter --> Prioriser --> Implémenter --> Vérifier --> Mesurer
```

Chaque livrable se termine par une proposition d'optimisation (dette technique,
perf, sécurité, DX). L'orchestrateur les classe et les replanifie.

## Mapping vers ce dépôt

- Garde-fous CI/CD → `.github/workflows/ci.yml`, `codeql.yml`, `deploy.yml`
- Sécurité → `apps/web/next.config.ts` (headers), `apps/web/src/lib/env.ts`,
  `.env.example`, `pnpm audit` + Gitleaks + Dependabot
- Tests → `apps/web/src/**/*.test.ts` (Vitest), `apps/web/e2e/` (Playwright)
- Observabilité → `apps/web/src/lib/logger.ts`, `apps/web/src/app/api/health/`
- Prompts système réutilisables → `docs/agents/prompts/`
