## Pourquoi

<!-- Quel problème cette PR résout, ou quelle valeur elle apporte. -->

## Quoi

<!-- Liste courte des changements. -->

## Comment tester

```bash
pnpm install
pnpm lint && pnpm typecheck && pnpm test
pnpm --filter web build
```

## Checklist

- [ ] Tests ajoutés / mis à jour
- [ ] Couverture ≥ 80 % sur les nouveaux modules
- [ ] Pas de secret en clair, pas de `console.log` en code prod
- [ ] CSP / headers sécurité non régressés
- [ ] `docs/` mis à jour si la PR change l'architecture publique
- [ ] Risques et plan de rollback documentés ci-dessous

## Risques / rollback

<!-- Que peut casser cette PR, comment revenir en arrière en < 5 minutes. -->
