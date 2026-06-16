#!/usr/bin/env bash
# Bootstrap d'un monorepo Next.js 15 + Fastify + PostgreSQL + Prisma + Vitest + Playwright.
# Lance ce script UNE FOIS, après avoir répondu aux 3 questions de cadrage.
#
# Usage : bash scripts/bootstrap.sh [project-name]

set -euo pipefail

PROJECT_NAME="${1:-my-app}"
ROOT="$(pwd)"

echo "→ Initialisation du monorepo '${PROJECT_NAME}' dans ${ROOT}"

# ─── Pré-requis ──────────────────────────────────────────────────────────────
command -v node >/dev/null    || { echo "Node.js requis (≥ 22). Installer via nvm."; exit 1; }
command -v pnpm >/dev/null    || npm i -g pnpm@latest
command -v docker >/dev/null  || echo "⚠ Docker absent : 'docker compose' indispensable pour la DB locale."

# ─── Workspaces pnpm ─────────────────────────────────────────────────────────
cat > pnpm-workspace.yaml <<'YAML'
packages:
  - apps/*
  - packages/*
YAML

cat > package.json <<JSON
{
  "name": "${PROJECT_NAME}",
  "private": true,
  "packageManager": "pnpm@9.0.0",
  "engines": { "node": ">=22.0.0" },
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "format:check": "prettier --check .",
    "format": "prettier --write .",
    "typecheck": "pnpm -r typecheck",
    "test": "pnpm -r test",
    "test:ci": "pnpm -r test:ci",
    "smoke": "playwright test --grep @smoke",
    "healthcheck": "node scripts/healthcheck.mjs",
    "db:up": "docker compose up -d postgres",
    "db:migrate": "pnpm --filter @app/api prisma migrate dev"
  },
  "devDependencies": {
    "prettier": "^3.3.3",
    "typescript": "^5.6.0"
  }
}
JSON

# ─── Apps : web (Next.js) ────────────────────────────────────────────────────
echo "→ Scaffolding apps/web (Next.js 15)"
mkdir -p apps
pnpm dlx create-next-app@latest apps/web \
  --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --no-git

# ─── Apps : api (Fastify) ────────────────────────────────────────────────────
echo "→ Scaffolding apps/api (Fastify + Prisma)"
mkdir -p apps/api/src/{routes,services,repositories,middlewares}
cat > apps/api/package.json <<'JSON'
{
  "name": "@app/api",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:ci": "vitest run --coverage"
  },
  "dependencies": {
    "@fastify/cors": "^9.0.1",
    "@fastify/helmet": "^11.1.1",
    "@fastify/rate-limit": "^9.1.0",
    "@fastify/sensible": "^5.6.0",
    "@prisma/client": "^5.20.0",
    "fastify": "^4.28.1",
    "pino": "^9.4.0",
    "pino-pretty": "^11.2.2",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.7.0",
    "@vitest/coverage-v8": "^2.1.0",
    "prisma": "^5.20.0",
    "tsx": "^4.19.0",
    "typescript": "^5.6.0",
    "vitest": "^2.1.0"
  }
}
JSON

cat > apps/api/tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
JSON

cat > apps/api/src/env.ts <<'TS'
import { z } from "zod";

const Env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3001),
  DATABASE_URL: z.string().url(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export const env = Env.parse(process.env);
TS

cat > apps/api/src/server.ts <<'TS'
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import sensible from "@fastify/sensible";
import { env } from "./env.js";
import { healthRoute } from "./routes/health.js";

export async function build() {
  const app = Fastify({
    logger: { level: env.LOG_LEVEL, transport: env.NODE_ENV === "development" ? { target: "pino-pretty" } : undefined },
    disableRequestLogging: false,
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true, credentials: true });
  await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });
  await app.register(sensible);
  await app.register(healthRoute);

  return app;
}

if (process.env.NODE_ENV !== "test") {
  const app = await build();
  await app.listen({ host: "0.0.0.0", port: env.PORT });
}
TS

cat > apps/api/src/routes/health.ts <<'TS'
import type { FastifyPluginAsync } from "fastify";

export const healthRoute: FastifyPluginAsync = async (app) => {
  app.get("/health", async () => ({ status: "ok", ts: new Date().toISOString() }));
};
TS

mkdir -p apps/api/prisma
cat > apps/api/prisma/schema.prisma <<'PRISMA'
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
}
PRISMA

# ─── Packages partagés ───────────────────────────────────────────────────────
mkdir -p packages/shared/src
cat > packages/shared/package.json <<'JSON'
{
  "name": "@app/shared",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": { "lint": "eslint .", "typecheck": "tsc --noEmit", "test": "vitest run", "test:ci": "vitest run --coverage" },
  "dependencies": { "zod": "^3.23.8" },
  "devDependencies": { "typescript": "^5.6.0", "vitest": "^2.1.0" }
}
JSON

cat > packages/shared/src/index.ts <<'TS'
import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
});
export type User = z.infer<typeof UserSchema>;
TS

# ─── Docker Compose dev ──────────────────────────────────────────────────────
cat > docker-compose.yml <<'YAML'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    ports: ["5432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 5s
      retries: 10
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
volumes:
  pgdata:
YAML

# ─── Dockerfile API ──────────────────────────────────────────────────────────
cat > apps/api/Dockerfile <<'DOCKER'
# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS base
ENV PNPM_HOME=/pnpm PATH=$PNPM_HOME:$PATH
RUN corepack enable

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm --filter @app/api build

FROM gcr.io/distroless/nodejs22-debian12 AS runtime
WORKDIR /app
COPY --from=build /app/apps/api/dist ./dist
COPY --from=deps  /app/node_modules ./node_modules
USER 1000
EXPOSE 3001
CMD ["dist/server.js"]
DOCKER

# ─── Prettier ────────────────────────────────────────────────────────────────
cat > .prettierrc.json <<'JSON'
{ "singleQuote": false, "semi": true, "trailingComma": "all", "printWidth": 100 }
JSON

echo
echo "✅ Bootstrap terminé."
echo
echo "Prochaines commandes :"
echo "  pnpm install"
echo "  pnpm db:up"
echo "  pnpm db:migrate --name init"
echo "  pnpm dev"
echo
echo "Puis ouvre Cursor → colle le system prompt de agents/00-orchestrator.md → décris ton brief."
