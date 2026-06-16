# Security Policy

This project is built **secure by design**, mapped to the
[OWASP Top 10:2021](https://owasp.org/Top10/).

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories
("Report a vulnerability") or to the maintainers — **do not** open a public
issue. We aim to acknowledge reports quickly and coordinate disclosure.

## Controls in this repository

| OWASP 2021 | Risk | Control in this repo |
|---|---|---|
| A01 | Broken Access Control | Deny-by-default route protection in `src/proxy.ts`; explicit RBAC checks (`src/lib/rbac.ts`) re-verified per endpoint in `src/app/api/secure/route.ts`. |
| A02 | Cryptographic Failures | Auth.js encrypted JWT sessions; `Secure`/`httpOnly`/`SameSite` cookies; HSTS; secrets never in code. |
| A03 | Injection | Zod validation for all untrusted input (`src/lib/validation.ts`); CSP blocks XSS; output is never built from raw input. |
| A04 | Insecure Design | Least-privilege defaults, fail-fast env validation (`src/lib/env.ts`), security middleware applied globally. |
| A05 | Security Misconfiguration | Hardened headers (`next.config.mjs` + `src/proxy.ts`), `poweredByHeader: false`, strict TS config. |
| A06 | Vulnerable Components | `npm audit` gate, Dependabot, SBOM (CycloneDX) — see `.github/`. |
| A07 | Auth Failures | OIDC (PKCE + state + nonce), short session lifetime + rotation, anti-bruteforce rate limiting (`src/lib/rate-limit.ts`). |
| A08 | Integrity Failures | Pinned dependencies + lockfile, CI builds from `npm ci`, signed SBOM artifact. |
| A09 | Logging Failures | Structured logging with PII/secret redaction (`src/lib/logger.ts`). |
| A10 | SSRF | Outbound `connect-src 'self'` CSP; OIDC issuer is an allow-listed, validated URL; no user-controlled fetch targets. |

## Secrets management

- No secrets are committed. `.env` is git-ignored; only `.env.example` is tracked.
- Production secrets are injected from a secret manager (Doppler / HashiCorp
  Vault / cloud secret store), never from files in the image.
- Secret scanning runs in CI via **gitleaks** (`.github/workflows/gitleaks.yml`).

## Automated security checks (CI)

- **SAST:** CodeQL (`security-extended`) — `.github/workflows/codeql.yml`
- **Secrets:** gitleaks — `.github/workflows/gitleaks.yml`
- **Dependencies:** `npm audit` (fails on high/critical) + CycloneDX SBOM —
  `.github/workflows/dependency-audit.yml`
- **Updates:** Dependabot (npm + GitHub Actions) — `.github/dependabot.yml`

Run locally:

```bash
npm run security:scan   # lint + typecheck + npm audit
npm run sbom            # generate sbom.json
```
