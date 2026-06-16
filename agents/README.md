# Équipe d'agents Cursor

Une équipe de 7 agents collabore pour construire et opérer l'application. Chaque agent a un **rôle**, des **inputs/outputs**, et un **system prompt** prêt à copier-coller dans Cursor (Background Agent, Cloud Agent, ou chat).

## Carte des agents

| ID  | Nom                   | Rôle court                                          | Fichier prompt                                                 |
| --- | --------------------- | --------------------------------------------------- | -------------------------------------------------------------- |
| 00  | Orchestrateur         | Découpe les tâches, dispatche, agrège les résultats | [`00-orchestrator.md`](00-orchestrator.md)                     |
| 01  | Architecte            | Conçoit la structure, écrit ADR, garde la cohérence | [`01-architect.md`](01-architect.md)                           |
| 02  | Sécurité              | OWASP, secrets, auth, audit deps                    | [`02-security.md`](02-security.md)                             |
| 03  | Tests                 | Unit / intégration / e2e, couverture                | [`03-testing.md`](03-testing.md)                               |
| 04  | DevOps                | CI/CD, Docker, infra, déploiement                   | [`04-devops.md`](04-devops.md)                                 |
| 05  | Observabilité         | Logs, métriques, traces, alertes                    | [`05-observability.md`](05-observability.md)                   |
| 06  | Amélioration continue | Refactor, perf, deps, propose des PRs               | [`06-continuous-improvement.md`](06-continuous-improvement.md) |

## Orchestration

```
                              ┌─────────────────────┐
                  Tâche  ───▶ │ 00 Orchestrateur    │
                              └─────────┬───────────┘
                                        │ décompose
        ┌───────────┬───────────┬───────┴────┬───────────┬─────────────┐
        ▼           ▼           ▼            ▼           ▼             ▼
   01 Archi    02 Sécu      03 Tests    04 DevOps  05 Obs.        06 Amélio
       │            │            │            │           │             │
       └────────────┴────────────┴────────────┴───────────┴─────────────┘
                                        │ agrège résultats
                                        ▼
                              ┌─────────────────────┐
                              │  PR / livrable      │
                              └─────────────────────┘
```

Voir [`workflows/orchestration.md`](workflows/orchestration.md) pour le détail (états, messages échangés, contrats).

## Convention de communication

Tous les agents échangent en **Markdown structuré** avec ce format minimal :

```yaml
---
agent: 02-security
task: 'Audit auth flow'
status: done # todo | in_progress | done | blocked
inputs:
  - apps/web/src/lib/auth.ts
outputs:
  - apps/web/src/middleware.ts
  - docs/security/audit-2026-06-16.md
findings:
  - severity: high
    title: 'Cookie session sans flag Secure'
    fix: 'Ajouter `secure: true` en prod'
followups:
  - 'Activer HSTS preload'
---
```

Ce front-matter permet à l'orchestrateur d'agréger automatiquement.

## Comment utiliser un agent dans Cursor

1. Ouvre Cursor → `Cmd/Ctrl+L` (chat) ou crée un Cloud Agent.
2. Colle le contenu du fichier prompt comme **system message** (ou en début de conversation : "Voici ton rôle : …").
3. Fournis le contexte : fichiers concernés, ticket, contrainte.
4. Demande un livrable précis.
