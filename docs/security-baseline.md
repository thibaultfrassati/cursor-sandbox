# Security Baseline

Use this checklist when adding application code to this repository. It is
aligned with OWASP Top 10:2021 and assumes a Node.js/Next.js style stack.

## Checklist

- [x] Secret files are ignored by default while `.env.example` remains tracked.
- [x] CI scans committed secrets with Gitleaks.
- [x] CI prepares CodeQL SAST for JavaScript and TypeScript sources.
- [x] CI reviews dependency changes and blocks moderate or higher severity
      vulnerable additions.
- [x] CI runs `npm audit` when an npm lockfile exists.
- [x] CI generates a CycloneDX SBOM when an npm lockfile exists.
- [x] Dependabot is configured for GitHub Actions and npm manifests.
- [ ] Add Auth.js v5 or OIDC authentication before exposing endpoints.
- [ ] Enforce explicit RBAC/ABAC authorization on every sensitive endpoint.
- [ ] Validate all external input with Zod or an equivalent schema validator.
- [ ] Add CSRF protection for browser-initiated state-changing requests.
- [ ] Add rate limiting and anti-bruteforce protection to auth and write paths.
- [ ] Configure CSP, HSTS, X-Content-Type-Options, Referrer-Policy, and frame
      embedding protections in the application HTTP layer.
- [ ] Redact PII, credentials, cookies, and tokens from logs.
- [ ] Load production secrets from Doppler, Vault, or a cloud secret manager via
      OIDC or another short-lived identity mechanism.

## Endpoint security rules

1. Deny by default. A missing authorization rule is a failed request, not an
   anonymous fallback.
2. Validate before authorization when parsing is required, then authorize on
   normalized identifiers such as user id, tenant id, and role.
3. Never trust client-provided role, tenant, price, ownership, or redirect URL
   fields without server-side verification.
4. Use allowlists for outbound URLs to prevent SSRF.
5. Keep service tokens scoped to the minimum API permissions and data resources.

## Recommended HTTP headers

```txt
Content-Security-Policy: default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Adjust CSP directives for required CDNs, fonts, images, analytics, and OIDC
providers by allowlisting exact origins. Avoid `unsafe-inline` and broad
wildcards unless a documented exception exists.

## Log redaction fields

Redact these keys recursively in structured logs:

- `authorization`
- `cookie`
- `set-cookie`
- `password`
- `token`
- `secret`
- `client_secret`
- `refresh_token`
- `access_token`
- `id_token`
