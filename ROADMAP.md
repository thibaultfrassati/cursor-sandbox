# Roadmap — Application web moderne pilotée par agents IA

Roadmap en 5 étapes. Chaque étape précise les **agents mobilisés**, le **livrable**, la
**Definition of Done** et le **mini-défi** d'apprentissage actif.

> Stack par défaut (la plus valorisable en entreprise/CV) : **Next.js + React + TypeScript**,
> back **Node/NestJS** ou **Python/FastAPI**, **PostgreSQL**, **GitHub Actions**, **OpenTelemetry**.

---

## Étape 1 — Fondations & cadrage
- **Agents** : 00 Orchestrateur, 01 Architecte.
- **Objectif** : figer le besoin, la stack, l'arborescence et les premiers contrats/ADR.
- **Livrables** : monorepo initialisé, ADR-001 (stack), contrats de base, conventions, README.
- **DoD** : `pnpm dev` (ou équivalent) démarre ; ADR + contrats versionnés.
- **Mini-défi** : rédige toi-même l'ADR-002 sur le choix back Node vs Python.

## Étape 2 — Cœur applicatif (front + back + auth)
- **Agents** : 02 Frontend, 03 Backend, 04 Sécurité (revue).
- **Objectif** : une première feature verticale de bout en bout avec authentification robuste.
- **Livrables** : page(s) Next.js, endpoints API typés, auth (sessions/JWT + hash argon2), validation.
- **DoD** : parcours utilisateur fonctionnel ; revue Sécurité PASS ; aucun secret en dur.
- **Mini-défi** : ajoute le rate limiting sur l'endpoint de login.

## Étape 3 — Qualité & tests
- **Agents** : 05 Tests/QA, 04 Sécurité.
- **Objectif** : filet de sécurité automatisé contre les régressions.
- **Livrables** : tests unitaires + intégration + un e2e Playwright, seuil de couverture.
- **DoD** : suite verte, couverture ≥ seuil, tests déterministes.
- **Mini-défi** : écris un test e2e du parcours d'inscription complet.

## Étape 4 — CI/CD & déploiement
- **Agents** : 06 DevOps/CI-CD, 04 Sécurité.
- **Objectif** : intégration et déploiement continus, sécurisés et reproductibles.
- **Livrables** : workflow GitHub Actions (lint → typecheck → tests → scan → build → deploy),
  conteneurisation, preview par PR, rollback documenté.
- **DoD** : pipeline vert sur une PR ; déploiement automatique + rollback testé.
- **Mini-défi** : ajoute un job `npm/pip audit` bloquant en cas de vulnérabilité élevée.

## Étape 5 — Observabilité & amélioration continue
- **Agents** : 07 Observabilité, 00 Orchestrateur.
- **Objectif** : voir, mesurer, alerter, puis boucler sur l'optimisation.
- **Livrables** : logs structurés, métriques, traces OpenTelemetry, dashboards, alertes SLO.
- **DoD** : signaux corrélés visibles ; alertes actionnables ; 1er rapport d'optimisation produit.
- **Mini-défi** : définis un SLO de disponibilité (ex : 99,9 %) et l'alerte d'error budget associée.

---

## Boucle d'amélioration continue
Après chaque étape, l'Orchestrateur récolte les signaux (Observabilité, Sécurité, Tests) et
crée de nouvelles tâches d'optimisation → retour à l'étape concernée. Le système s'améliore
automatiquement à chaque cycle.
