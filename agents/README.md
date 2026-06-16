# Architecture multi-agents

Cet espace de travail orchestre **9 agents spécialisés** pour construire et faire évoluer une application web moderne, sécurisée et en amélioration continue.

## Vue d'ensemble

```mermaid
flowchart TD
    U[Toi : Product Owner / Dev] -->|brief| O[00 — Orchestrator]
    O --> A[01 — Architect]
    O --> F[02 — Frontend]
    O --> B[03 — Backend]
    O --> S[04 — Security]
    O --> Q[05 — Tests & QA]
    O --> D[06 — DevOps / CI-CD]
    O --> X[07 — Observability]
    O --> I[08 — Improvement]

    A --> F
    A --> B
    F --> Q
    B --> Q
    Q --> D
    S --> D
    D --> X
    X --> I
    I --> O
```

## Convention de routage

L'**Orchestrator** est le seul point d'entrée. Il :

1. Lit le brief utilisateur.
2. Décompose en sous-tâches.
3. Délègue à un (ou plusieurs en parallèle) agent spécialiste.
4. Consolide les livrables.
5. Demande à l'agent **Improvement** une boucle de feedback avant clôture.

## Comment utiliser ces prompts

Chaque fichier `XX-*.md` contient :

- **Rôle** : mission et périmètre.
- **Inputs attendus** : ce qu'il faut lui fournir.
- **Outputs garantis** : ce qu'il produit toujours.
- **System prompt** : à copier-coller dans n'importe quel LLM (Claude, GPT, Cursor agent, etc.).
- **Guardrails** : ce qu'il ne doit jamais faire.

Pour lancer un agent dans Cursor : créer un nouveau chat, coller le system prompt comme premier message, puis donner la tâche.

## Matrice des responsabilités (RACI simplifiée)

| Domaine            | Architect | Frontend | Backend | Security | QA  | DevOps | Obs | Improve |
| ------------------ | --------- | -------- | ------- | -------- | --- | ------ | --- | ------- |
| Choix de stack     | R         | C        | C       | C        | I   | C      | I   | I       |
| Code UI            | A         | R        | I       | C        | C   | I      | I   | C       |
| Code API/Domaine   | A         | I        | R       | C        | C   | I      | I   | C       |
| Auth & secrets     | C         | I        | C       | R        | C   | C      | I   | I       |
| Tests              | I         | C        | C       | C        | R   | C      | I   | C       |
| Pipelines          | I         | I        | I       | C        | C   | R      | C   | I       |
| Logs / métriques   | C         | I        | C       | C        | I   | C      | R   | C       |
| Roadmap continue   | C         | C        | C       | C        | C   | C      | C   | R       |

R = Responsible · A = Accountable · C = Consulted · I = Informed
