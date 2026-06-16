# Politique de sécurité

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir d'issue publique pour un problème de sécurité.

- Envoyez un mail au mainteneur (à compléter : `security@example.com`).
- Ou utilisez la fonction GitHub _Private vulnerability reporting_ sur ce repo.

Délai de réponse cible : **72h** ouvrées.

## Périmètre

Tout ce qui est dans ce repo, ainsi que les déploiements publics dérivés.

## Pratiques internes

- OWASP Top 10 appliqué (cf. `agents/02-security.md`).
- CodeQL + dependency-review en CI (cf. `.github/workflows/`).
- Secrets jamais commités ; gérés via GitHub Actions secrets / Vercel env / SSM.
- Reviews humaines obligatoires sur `main`.
- Mises à jour de dépendances hebdomadaires (Dependabot + agent 06).

## Versions supportées

Seule la branche `main` est supportée tant que le projet est en phase atelier.
