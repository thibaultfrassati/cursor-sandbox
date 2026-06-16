# Architecture

## Vue d'ensemble

```
                       ┌──────────────────────────┐
   Browser ─── HTTPS ─▶│  Next.js 15 (Vercel/      │
                       │  conteneur Docker)        │
                       │                           │
                       │  ┌─ React Server Comps ─┐ │
                       │  │ - layout, pages      │ │
                       │  │ - server actions     │ │
                       │  └──────────────────────┘ │
                       │  ┌─ Route handlers ─────┐ │
                       │  │ /api/health          │ │
                       │  │ /api/auth/*          │ │
                       │  │ /api/v1/*            │ │
                       │  └──────────────────────┘ │
                       │  Middleware:              │
                       │   - CSP/HSTS/security hdrs│
                       │   - request-id            │
                       │   - rate-limit            │
                       └─────────┬─────────────────┘
                                 │ Drizzle ORM (pg)
                                 ▼
                       ┌──────────────────────────┐
                       │  PostgreSQL 16            │
                       └──────────────────────────┘

  Observabilité : Pino (logs JSON stdout) + OpenTelemetry OTLP
                  → Grafana Cloud / Tempo / Honeycomb
```

## Principes

1. **Server-first** : tout ce qui peut être rendu côté serveur l'est (RSC). Les Client Components sont opt-in (`"use client"`).
2. **Validation aux frontières** : Zod sur entrées HTTP, sur env (au boot), sur formulaires (`zodResolver`).
3. **Zero trust** : chaque route API valide la session via `requireSession()`.
4. **Idempotence des migrations** : Drizzle Kit + fichiers SQL versionnés.
5. **12-factor** : config via env, logs sur stdout, stateless processes.

## Modules

```
apps/web/src/
  app/                # Next.js App Router (RSC)
    api/              # Route handlers
    (auth)/           # Routes groupées (login, register)
    (app)/            # Routes authentifiées
  lib/                # Code partagé
    env.ts            # Validation Zod des variables d'env
    logger.ts         # Pino structuré
    db.ts             # Drizzle client (à ajouter étape 2/3)
    auth.ts           # Auth.js config (à ajouter étape 2)
  components/         # Composants UI réutilisables
  middleware.ts       # Headers sécurité + request-id
```

## Décisions clés

- **Pas de Pages Router** : tout en App Router (Next.js ≥ 13.4).
- **Pas de Prisma** : Drizzle pour la perf, le typage et la portabilité SQL.
- **Pas de Redux** : Server state via RSC + `useSWR`/`tanstack-query` côté client si besoin.
- **Pas de CSS-in-JS runtime** (Emotion, styled-components) : Tailwind statique + CSS modules ponctuels.

Voir `docs/adr/` pour le détail des choix.
