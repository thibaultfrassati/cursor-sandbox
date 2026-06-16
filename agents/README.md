# Équipe d'agents IA — Hub d'orchestration

Ce dossier contient les **prompts système réutilisables** d'une équipe d'agents conçue pour
construire, sécuriser et faire évoluer en continu une application web moderne.

> **Stack cible par défaut** : Next.js (App Router) + React + TypeScript côté front,
> Node.js (NestJS ou Next API routes) **ou** Python (FastAPI) côté back, PostgreSQL,
> tests Vitest/Playwright, CI/CD GitHub Actions, observabilité OpenTelemetry.
> Ce choix maximise la valeur CV (technos les plus demandées en entreprise).

---

## 1. Vue d'ensemble des agents

| # | Agent | Rôle en une phrase |
|---|-------|--------------------|
| 00 | **Orchestrateur** | Découpe la demande, choisit le bon agent, vérifie la cohérence globale et la Definition of Done. |
| 01 | **Architecte** | Décide la structure, les frontières de modules, les choix techniques et les ADR. |
| 02 | **Frontend** | Implémente l'UI Next.js/React, accessible, performante et typée. |
| 03 | **Backend** | Implémente l'API (Node/Python), la logique métier, la persistance et les contrats. |
| 04 | **Sécurité** | Applique OWASP Top 10, gère secrets/auth, audite et bloque les régressions de sécurité. |
| 05 | **Tests / QA** | Garantit la couverture (unit, intégration, e2e) et la non-régression. |
| 06 | **DevOps / CI-CD** | Pipelines, build, déploiement automatisé, environnements et rollbacks. |
| 07 | **Observabilité** | Logs structurés, métriques, traces, alertes et SLO. |

---

## 2. Comment ils s'orchestrent

```
            ┌────────────────────────────┐
            │      00 · ORCHESTRATEUR     │
            │  (reçoit la demande user)   │
            └──────────────┬─────────────┘
                           │ découpe en tâches + Definition of Done
        ┌──────────────────┼───────────────────────────────┐
        ▼                  ▼                                 ▼
 ┌─────────────┐   ┌───────────────┐                ┌────────────────┐
 │01 ARCHITECTE│──▶│ 02 FRONTEND   │                │ 04 SÉCURITÉ    │ (transverse,
 │  (design)   │   │ 03 BACKEND    │◀──contrats────▶│  audit continu)│  gate sur tout)
 └─────────────┘   └──────┬────────┘                └───────┬────────┘
                          │ code prêt                       │ revue
                          ▼                                 ▼
                   ┌───────────────┐   tests verts   ┌────────────────┐
                   │ 05 TESTS / QA │────────────────▶│ 06 DEVOPS/CICD │
                   └───────────────┘                 └───────┬────────┘
                                                              │ déployé
                                                              ▼
                                                     ┌────────────────┐
                                                     │07 OBSERVABILITÉ│
                                                     │ feedback ───────┼──▶ retour Orchestrateur
                                                     └────────────────┘   (amélioration continue)
```

**Principes d'orchestration :**

1. **Point d'entrée unique** : toute demande passe par l'Orchestrateur, qui produit un plan
   (tâches + critères d'acceptation + agent responsable).
2. **Contrats avant code** : Architecte fige les contrats d'API/types ; Frontend et Backend
   travaillent en parallèle contre ces contrats.
3. **Sécurité = gate transverse** : aucun livrable ne « passe » sans revue de l'agent Sécurité.
4. **Qualité = gate automatique** : pas de merge si Tests/QA est rouge.
5. **Boucle d'amélioration continue** : Observabilité renvoie les signaux (erreurs, latence,
   coût) à l'Orchestrateur qui crée de nouvelles tâches d'optimisation.

---

## 3. Comment utiliser ces agents dans Cursor

Tu as 3 façons de matérialiser ces agents dans notre espace de travail Cursor :

1. **Custom Modes / Chats dédiés** : copie le contenu d'un fichier `agents/0X-*.md` comme
   prompt système d'un mode personnalisé (un mode par agent).
2. **Rules `.cursor/rules/*.mdc`** : les règles transverses (sécurité, conventions) sont déjà
   posées dans `.cursor/rules/` et s'appliquent automatiquement.
3. **Cloud Agents** : lance un agent cloud en lui collant le prompt d'un agent + la tâche.

> Chaque fichier agent suit le même gabarit : **Rôle → Périmètre → Entrées/Sorties →
> Règles non négociables → Definition of Done → Format de réponse**.
