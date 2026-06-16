# Architecture cible (à confirmer après réponse aux 3 questions)

> Ce document est un squelette. L'agent `01-architect` le remplit complètement après ton brief.

## Vue C4 — Niveau 2 (Containers)

```mermaid
flowchart LR
    User([Utilisateur])
    subgraph Edge
      CDN[CDN / Vercel Edge]
    end
    subgraph App
      Web[Next.js 15 - SSR/RSC]
      API[Fastify ou FastAPI]
      Worker[Worker queue<br/>BullMQ ou Celery]
    end
    subgraph Data
      DB[(PostgreSQL 16)]
      Cache[(Redis)]
      Object[(S3 / R2)]
    end
    subgraph Tiers
      Auth[Auth.js v5 / Clerk]
      Mail[Resend]
      Pay[Stripe]
      Obs[Grafana Cloud / Datadog]
    end

    User --> CDN --> Web
    Web -->|tRPC ou REST| API
    Web --> Auth
    API --> DB
    API --> Cache
    API --> Object
    API --> Pay
    Worker --> DB
    Worker --> Mail
    Web -. OTel .-> Obs
    API -. OTel .-> Obs
    Worker -. OTel .-> Obs
```

## Choix par défaut (modifiables par l'Architect)

| Couche       | Choix                                                          | Pourquoi (1-2 phrases)                                                              |
| ------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Frontend     | Next.js 15 (App Router, RSC), Tailwind, shadcn/ui, TanStack    | Standard de marché, RSC = moins de JS client, écosystème mature.                    |
| API          | Fastify + Zod + Prisma (Node) **OU** FastAPI + Pydantic (Py)   | Node si stack unifiée TS ; Python si workloads IA/ML.                               |
| Auth         | Auth.js v5 self-host **ou** Clerk                              | Auth.js : flexible, gratuit, conforme RGPD. Clerk : time-to-market max.             |
| DB           | PostgreSQL 16 + Prisma                                         | Standard universel, RLS possible, types riches, scale verticale large.              |
| Cache/Queue  | Redis 7 + BullMQ (Node) / RQ ou Celery (Py)                    | Bien outillé, support managé partout.                                               |
| Object store | S3 / R2                                                        | API standard, presigned URLs pour upload direct.                                    |
| Infra        | Vercel (web) + Fly.io ou AWS ECS (api) + Neon/RDS (db)         | Vercel = DX top pour Next.js. Fly = simple multi-région. AWS = sortie d'urgence.    |
| IaC          | Terraform 1.7+ (si AWS) / configs déclaratives sinon           | État partagé verrouillé, modules réutilisables.                                     |
| Observabilité| OpenTelemetry → Grafana Cloud free → Datadog si scale          | Standard ouvert, pas de lock-in agent propriétaire.                                 |

## Découpage monorepo recommandé

```text
.
├── apps/
│   ├── web/         # Next.js
│   ├── api/         # Fastify ou FastAPI
│   └── worker/      # jobs asynchrones (optionnel)
├── packages/
│   ├── shared/      # types/schemas Zod partagés
│   ├── ui/          # design system (shadcn-based)
│   └── config/      # eslint, tsconfig, tailwind preset
├── prisma/          # schema + migrations
├── infra/           # Terraform / configs cloud
└── docs/
```

Gestionnaire : **pnpm workspaces** ou **Turborepo**.
