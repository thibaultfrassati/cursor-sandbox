# ADR 0001 — Choix de la stack initiale

- **Statut** : Accepté
- **Date** : 2026-06-16
- **Contexte** : besoin d'une stack alignée avec la demande du marché des grandes entreprises (FAANG, scale-ups, ESN) tout en restant moderne, sécurisée et productive.

## Décision

| Catégorie       | Choix retenu                | Alternatives écartées          | Justification courte                                    |
| --------------- | --------------------------- | ------------------------------ | ------------------------------------------------------- |
| Framework       | **Next.js 15 (App Router)** | Remix, SvelteKit, Astro        | Demande marché n°1 ; RSC ; écosystème                   |
| Langage         | **TypeScript strict**       | JavaScript, Flow               | Standard entreprise                                     |
| ORM             | **Drizzle**                 | Prisma, TypeORM                | Léger, TS-first, SQL idiomatique, edge-compatible       |
| DB              | **PostgreSQL**              | MySQL, MongoDB                 | Polyvalent, JSONB, extensions, géré partout             |
| Auth            | **Auth.js v5**              | Clerk, Supabase Auth, custom   | OSS, multi-provider, intégré Next                       |
| Styling         | **Tailwind 4**              | CSS Modules seuls, MUI, Chakra | Vélocité + cohérence design system                      |
| Tests           | **Vitest + Playwright**     | Jest + Cypress                 | Vitest = vite & ESM-native ; Playwright > Cypress en CI |
| Package manager | **pnpm**                    | npm, yarn                      | Workspaces rapides, content-addressable store           |
| CI              | **GitHub Actions**          | GitLab CI, CircleCI            | Là où vit le code, gratuit OSS                          |
| Logs            | **Pino**                    | Winston, console               | Le plus rapide, JSON natif                              |
| Tracing         | **OpenTelemetry**           | Datadog APM propriétaire       | Standard CNCF, vendor-neutral                           |

## Conséquences

- ✅ CV-friendly : toutes ces technos apparaissent dans 70 %+ des offres "fullstack senior" 2026.
- ✅ Sécurité maîtrisée (Zod aux frontières, Auth.js mature).
- ⚠️ Next.js évolue vite : pinning strict des versions + Renovate hebdo.
- ⚠️ Drizzle moins de tutoriels que Prisma — accepter la courbe.
