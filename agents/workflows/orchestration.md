# Orchestration des agents — protocoles & contrats

## Diagramme de séquence type (nouvelle feature)

```
Humain          00 Orch      01 Archi   02 Sécu   03 Tests   04 DevOps  05 Obs.   06 Amélio
  │                │             │          │         │          │         │          │
  │── feature ───▶│             │          │         │          │         │          │
  │                │── design ─▶│          │         │          │         │          │
  │                │◀── ADR ────│          │         │          │         │          │
  │                │── audit ──────────────▶│         │          │         │          │
  │                │◀── report ─────────────│         │          │         │          │
  │                │── tests ────────────────────────▶│          │         │          │
  │                │◀── *.test.ts ───────────────────│           │         │          │
  │                │── pipeline ─────────────────────────────────▶│        │          │
  │                │◀── ci.yml ──────────────────────────────────│         │          │
  │                │── obs hooks ─────────────────────────────────────────▶│          │
  │                │◀── logger/otel ─────────────────────────────────────│            │
  │                │── post-merge follow-up ───────────────────────────────────────▶│
  │◀── synthèse ──│             │          │         │          │         │          │
```

## Contrats minimaux entre agents

Tout agent qui produit du code produit aussi :

1. Un **diff** (patch ou PR).
2. Un **front-matter YAML** (cf. `agents/README.md`).
3. Des **followups** explicites pour les autres agents si nécessaire.

L'orchestrateur (00) lit ces front-matters et **route** automatiquement :

| Si un agent renvoie…           | …l'orchestrateur invoque…              |
| ------------------------------ | -------------------------------------- |
| `findings: [{severity: high}]` | 02-security en priorité                |
| `coverage_delta: -X%`          | 03-testing                             |
| nouveau workflow YAML          | 04-devops pour revue                   |
| nouveau log/metric/trace       | 05-observability pour valider format   |
| dette technique signalée       | 06-continuous-improvement à programmer |

## États d'une tâche

```
todo  ──▶ in_progress  ──▶ review  ──▶ done
                │              │
                └──▶ blocked ◀─┘
```

## Boucle d'amélioration continue (étape 5 de la roadmap)

```
   ┌──────────────────────────────┐
   │ cron hebdo GitHub Actions    │
   └──────────────┬───────────────┘
                  ▼
   ┌──────────────────────────────┐
   │ Renovate : MAJ deps mineures │
   └──────────────┬───────────────┘
                  ▼
   ┌──────────────────────────────┐
   │ 06 Amélio analyse repo+logs  │
   │  → propose patchs            │
   └──────────────┬───────────────┘
                  ▼
   ┌──────────────────────────────┐
   │ CI (lint, test, build, sécu) │
   └──────────────┬───────────────┘
                  ▼
   ┌──────────────────────────────┐
   │ PR draft + revue humaine     │
   └──────────────────────────────┘
```
