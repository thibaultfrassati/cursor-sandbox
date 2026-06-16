# cursor-sandbox

Secure-by-design **Next.js 16 + Auth.js v5** baseline, hardened against the
[OWASP Top 10:2021](https://owasp.org/Top10/). See [`SECURITY.md`](./SECURITY.md)
for the full control mapping.

## Features

- **Security headers** — HSTS, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`, COOP/CORP, and a **per-request CSP nonce**
  (`next.config.mjs` + `src/proxy.ts`).
- **Auth.js v5 (OIDC)** — encrypted JWT sessions, `Secure`/`httpOnly`/`SameSite`
  cookies, PKCE + state + nonce, short-lived rotating sessions (`src/auth.ts`).
- **RBAC, deny-by-default** — central permission matrix (`src/lib/rbac.ts`),
  enforced in the proxy and re-checked per endpoint.
- **Input validation** — Zod schemas + safe parsers (`src/lib/validation.ts`).
- **CSRF & abuse protection** — origin allow-list + double-submit token
  (`src/lib/csrf.ts`), sliding-window rate limiting (`src/lib/rate-limit.ts`).
- **Secrets hygiene** — `.env.example`, git-ignored `.env`, gitleaks config.
- **Privacy-safe logging** — PII/credential redaction (`src/lib/logger.ts`).
- **CI security** — CodeQL (SAST), gitleaks, `npm audit`, CycloneDX SBOM,
  Dependabot.

## Getting started

```bash
cp .env.example .env
# generate a strong secret:
echo "AUTH_SECRET=$(openssl rand -base64 33)" >> .env

npm install
npm run dev          # http://localhost:3000
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js dev / production build / serve |
| `npm run lint` | ESLint (incl. security rules) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run audit` | `npm audit` (fails on high/critical) |
| `npm run sbom` | Generate CycloneDX `sbom.json` |
| `npm run security:scan` | lint + typecheck + audit |

## Example protected endpoint

`src/app/api/secure/route.ts` demonstrates the full chain: authentication →
rate limiting → CSRF → RBAC → Zod validation, all deny-by-default.
