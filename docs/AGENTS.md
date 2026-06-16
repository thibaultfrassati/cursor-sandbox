# Architecture des agents & orchestration

Cette équipe d'agents transforme une intention produit en code livré, sécurisé et amélioré en continu.
Chaque agent a un **rôle unique**, des **entrées/sorties claires** et un **prompt système réutilisable**
(dans le dossier [`agents/`](../agents/)).

## Carte des agents

| # | Agent | Rôle en une phrase | Prompt système |
|---|---|---|---|
| 0 | **Orchestrateur** | Découpe la demande, route vers les bons agents, agrège les résultats, garde le cap. | [`agents/00-orchestrateur.md`](../agents/00-orchestrateur.md) |
| 1 | **Architecture** | Conçoit la structure, scaffolde le monorepo, fixe les conventions. | [`agents/01-agent-architecture.md`](../agents/01-agent-architecture.md) |
| 2 | **Sécurité** | Applique OWASP Top 10, gère secrets, auth, en-têtes, validation. | [`agents/02-agent-securite.md`](../agents/02-agent-securite.md) |
| 3 | **Tests / QA** | Écrit et maintient tests unitaires, intégration et e2e ; vise la couverture utile. | [`agents/03-agent-tests.md`](../agents/03-agent-tests.md) |
| 4 | **DevOps / CI-CD** | Pipelines GitHub Actions, build, déploiement, environnements. | [`agents/04-agent-devops-cicd.md`](../agents/04-agent-devops-cicd.md) |
| 5 | **Observabilité** | Logs structurés, traces, métriques, dashboards, alertes. | [`agents/05-agent-observabilite.md`](../agents/05-agent-observabilite.md) |
| 6 | **Revue & Amélioration** | Analyse en continu, propose des optimisations, ouvre des PR ciblées. | [`agents/06-agent-revue-amelioration.md`](../agents/06-agent-revue-amelioration.md) |

## Comment ils s'orchestrent

```mermaid
flowchart TD
    U[Demande utilisateur] --> O[Orchestrateur]
    O -->|tâche d'archi| A1[Architecture]
    O -->|exigences sécu| A2[Sécurité]
    O -->|stratégie de test| A3[Tests/QA]
    O -->|pipeline & déploiement| A4[DevOps/CI-CD]
    O -->|instrumentation| A5[Observabilité]
    A1 --> O
    A2 --> O
    A3 --> O
    A4 --> O
    A5 --> O
    O --> R[Agent Revue & Amélioration]
    R -->|PR d'optimisation| O
    O --> H{Validation humaine}
    H -->|OK| M[Merge & déploiement]
    H -->|à revoir| O
```

### Protocole d'échange (contrat commun)

Pour rester composables, tous les agents échangent via un format structuré :

```jsonc
// Tâche envoyée par l'Orchestrateur à un agent spécialisé
{
  "task_id": "uuid",
  "agent": "securite",
  "goal": "Ajouter validation Zod + rate limiting sur /api/auth",
  "context": { "files": ["apps/api/src/auth/*"], "constraints": ["OWASP A01, A07"] },
  "acceptance_criteria": ["tests passent", "0 secret en clair", "headers CSP présents"]
}
```

```jsonc
// Réponse standard d'un agent
{
  "task_id": "uuid",
  "status": "done | needs_human | blocked",
  "changes": ["liste de fichiers modifiés"],
  "why": "1-2 phrases de justification",
  "next_step": "recommandation",
  "risks": ["points de vigilance"]
}
```

### Principes d'orchestration

1. **Un seul agent leader par tâche** ; les autres sont consultés mais ne committent pas en parallèle.
2. **Boucle observabilité → amélioration** : l'Agent Revue se déclenche sur signaux (erreurs, latence, dette).
3. **Garde-fous** : tout changement « sensible » (auth, secrets, infra prod) exige une validation humaine.
4. **Traçabilité** : chaque PR référence le `task_id` et la justification (`why`).
5. **Idempotence & petites PR** : une PR = un changement logique, facile à relire et à revert.

## Modes d'autonomie

- **Mode proposition** : les agents ouvrent des PR en *draft* + commentaire, l'humain valide.
- **Mode semi-auto** : merge auto autorisé seulement si CI verte ET changement non sensible.
- **Mode auto encadré** : auto sur périmètre restreint (docs, deps mineures, refacto sûrs) avec quotas.

> Recommandation de départ : **mode proposition** pour les zones sensibles, **semi-auto** pour le reste.
