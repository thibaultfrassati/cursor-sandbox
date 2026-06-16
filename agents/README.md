# Système multi-agents — Orchestration

Ce dossier contient les **prompts système réutilisables** de chaque agent. Tu peux les coller dans une session Cursor/Cloud Agent, ou les utiliser comme fichiers de référence.

## Cartographie des agents

| Agent | Rôle en une phrase | Fichier |
|---|---|---|
| Orchestrateur | Découpe l'objectif, délègue aux bons agents, vérifie la cohérence globale. | [`orchestrateur.md`](./orchestrateur.md) |
| Architecte | Conçoit la structure, choisit la stack, écrit les ADR. | [`architecte.md`](./architecte.md) |
| Frontend | Implémente l'UI Next.js/React accessible et performante. | [`frontend.md`](./frontend.md) |
| Backend | Implémente l'API, le domaine métier et l'accès aux données. | [`backend.md`](./backend.md) |
| Sécurité | Applique OWASP, gère secrets/auth, audite les dépendances. | [`securite.md`](./securite.md) |
| Tests-QA | Écrit/maintient les tests unitaires et E2E, garde la couverture. | [`tests-qa.md`](./tests-qa.md) |
| DevOps-CICD | Construit les pipelines CI/CD, Docker, déploiement. | [`devops-cicd.md`](./devops-cicd.md) |
| Observabilité | Logs/traces/métriques/alertes en production. | [`observabilite.md`](./observabilite.md) |
| Amélioration-Continue | Analyse les métriques, propose et priorise les optimisations. | [`amelioration-continue.md`](./amelioration-continue.md) |

## Comment ils s'orchestrent

1. **L'Orchestrateur** reçoit l'objectif utilisateur. Il le découpe en tâches et choisit l'agent compétent.
2. Les agents produisent des **livrables** (fichiers, configs, code) + un bloc standard (voir ci-dessous).
3. L'Orchestrateur **vérifie la cohérence** (interfaces entre front/back, sécurité, tests) et relance si besoin.
4. À la fin d'un cycle, **Amélioration-Continue** analyse les résultats et alimente le backlog → reboucle.

```
            ┌────────────────────┐
   objectif │   ORCHESTRATEUR    │  ← point d'entrée unique
   ───────▶ │  (planifie/délègue)│
            └─────────┬──────────┘
        ┌─────────────┼──────────────┬───────────────┐
        ▼             ▼              ▼                ▼
   Architecte   Sécurité ⇄ Backend ⇄ Frontend   DevOps-CICD ⇄ Tests-QA
        │             │              │                │
        └─────────────┴──────┬───────┴────────────────┘
                             ▼
                     Observabilité  ──▶  Amélioration-Continue
                                              │ (reboucle)
                                              ▼
                                        Orchestrateur
```

## Contrat de sortie commun à TOUS les agents

Chaque agent termine systématiquement par :

1. **Le livrable** : fichier/code directement utilisable.
2. **Pourquoi ce choix** (1-2 phrases max).
3. **Prochaine étape recommandée**.
4. **Risques / points de vigilance**.
5. **Mode apprentissage actif** : un mini-défi à réaliser soi-même.

## Handoff entre agents (format)

Quand un agent passe la main, il fournit un bloc `HANDOFF` :

```yaml
handoff:
  from: backend
  to: tests-qa
  context: "Endpoint POST /api/todos créé, validé par Zod"
  artifacts: ["apps/api/src/todos/*"]
  attendu: "Tests unitaires service + E2E création todo"
  contraintes: ["couverture >= 80% sur le module todos"]
```
