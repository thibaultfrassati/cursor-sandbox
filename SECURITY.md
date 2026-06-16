# Security policy

## Reporting a vulnerability

Email **security@example.com** (PGP key in `/.well-known/security.txt`).
Do **not** open public issues for security reports. We acknowledge within 72h
and aim to ship a fix or mitigation within 30 days.

## Threat model (OWASP Top 10:2021 mapping)

| Risk | Where it's mitigated |
| --- | --- |
| A01 Broken Access Control | `security/authz.ts` (deny-by-default), `middleware.ts`, `requireRole()` on every mutating handler |
| A02 Cryptographic Failures | HSTS + `__Host-` cookies + TLS-only DSNs in `.env.example`; `AUTH_SECRET` rotated quarterly |
| A03 Injection | Zod at the boundary (`security/validation.ts`); parameterised queries only (Prisma/Drizzle); CSP with nonces (`security/headers.ts`) |
| A04 Insecure Design | This file + reviewer checklist below; threat modelling per feature |
| A05 Security Misconfiguration | `applySecurityHeaders` enforces CSP/HSTS/XCTO/Referrer/COOP/CORP/COEP; X-Powered-By stripped |
| A06 Vulnerable Components | `npm audit` (high+), Dependabot weekly groups, CycloneDX SBOM in CI |
| A07 ID & Auth Failures | Auth.js v5 OIDC with PKCE+state+nonce; 8h sessions; rate-limited sign-in |
| A08 Software & Data Integrity | Lockfiles committed; Dependabot for GH Actions pinned by major; SBOM artifact |
| A09 Logging & Monitoring | `security/logger.ts` redacts PII, JWTs, cookies; structured JSON; no secrets in logs |
| A10 SSRF | All outbound `fetch` MUST go through `security/safeFetch.ts` (TODO) with allow-listed hosts and resolved IP guard |

## Reviewer checklist (paste into PR template)

- [ ] No new endpoint without `requireRole()` or explicit `PUBLIC_PREFIXES` entry
- [ ] All request bodies/queries parsed via Zod schema with size cap
- [ ] No `dangerouslySetInnerHTML`, `eval`, `new Function`, or string-built SQL
- [ ] No secret/PII/JWT in logs, errors, or telemetry payloads
- [ ] CSP not weakened (no new `'unsafe-inline'` / `'unsafe-eval'`)
- [ ] New cookies: `Secure`, `HttpOnly` where possible, `SameSite=Lax|Strict`, `__Host-` prefix when path=/
- [ ] New outbound HTTP call goes through SSRF-safe wrapper
- [ ] DB role uses least privilege (no `OWNER`, no `SUPERUSER`)
- [ ] Tests cover authz: 401 unauth, 403 wrong role, 200 right role
- [ ] `npm audit --omit=dev --audit-level=high` passes locally

## Secret management

- Source of truth: **Doppler** (prod, staging) / **GitHub Actions secrets** (CI).
- Local dev: `doppler run -- pnpm dev` or `.env.local` (gitignored).
- Rotation: `AUTH_SECRET` and DB passwords every 90 days; OIDC client secret every 180 days.
- Anything matching `gitleaks` rules blocks the PR.

## Headers cheatsheet (defaults shipped)

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; …
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```
