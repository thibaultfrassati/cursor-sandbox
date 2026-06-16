# cursor-sandbox — Application web pilotée par des agents IA

Espace de travail pour apprendre à construire une application web moderne
(**React, Next.js, Node.js, Python, TypeScript**), **sécurisée by design**, avec **CI/CD**,
**observabilité** et **amélioration continue** orchestrée par une équipe d'**agents IA**.

## Démarrage rapide

1. Lis la **roadmap** : [`docs/ROADMAP.md`](docs/ROADMAP.md) — 5 étapes, de la fondation à la boucle agentique.
2. Comprends l'**équipe d'agents** : [`docs/AGENTS.md`](docs/AGENTS.md) — rôles + orchestration.
3. Réutilise les **prompts système** des agents dans [`agents/`](agents/).
4. Les standards du projet sont appliqués automatiquement via [`.cursor/rules/projet-standards.mdc`](.cursor/rules/projet-standards.mdc).

## Les agents

| Agent | Rôle | Prompt |
|---|---|---|
| Orchestrateur | Découpe & route les tâches | [`agents/00-orchestrateur.md`](agents/00-orchestrateur.md) |
| Architecture | Scaffolding & conventions | [`agents/01-agent-architecture.md`](agents/01-agent-architecture.md) |
| Sécurité | OWASP, secrets, auth | [`agents/02-agent-securite.md`](agents/02-agent-securite.md) |
| Tests / QA | Pyramide de tests | [`agents/03-agent-tests.md`](agents/03-agent-tests.md) |
| DevOps / CI-CD | Pipelines & déploiement | [`agents/04-agent-devops-cicd.md`](agents/04-agent-devops-cicd.md) |
| Observabilité | Logs, traces, métriques | [`agents/05-agent-observabilite.md`](agents/05-agent-observabilite.md) |
| Revue & Amélioration | Optimisation continue | [`agents/06-agent-revue-amelioration.md`](agents/06-agent-revue-amelioration.md) |

## Piliers techniques

- Dernières versions stables • Sécurité by design (OWASP) • CI/CD intégré • Observabilité • Amélioration continue.

> Les choix de stack sont des valeurs par défaut raisonnables, à ajuster selon le cadrage du projet
> (voir les 3 questions de cadrage dans la PR / l'échange initial).
