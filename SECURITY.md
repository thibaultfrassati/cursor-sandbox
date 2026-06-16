# Security Policy

## Supported versions

This repository is currently a sandbox. Apply the controls below to every
service before exposing it outside a trusted development environment.

## Reporting a vulnerability

Report suspected vulnerabilities privately through the repository owner's
preferred security contact. Do not open public issues containing exploit
details, credentials, tokens, personal data, or infrastructure identifiers.

## Security requirements for application code

- Authentication uses Auth.js v5 or an OIDC provider with secure, HTTP-only
  cookies and short-lived sessions.
- Authorization is explicit on every sensitive endpoint. The default decision
  is deny unless the caller's role and tenant/context are validated.
- Input validation happens at every trust boundary with a schema validator such
  as Zod. Reject unexpected fields and normalize data before persistence.
- CSRF protection is required for browser-initiated state changes.
- Rate limiting and anti-bruteforce controls are required for login, password
  reset, token exchange, and other high-value endpoints.
- Security headers are required on all HTTP responses: Content-Security-Policy,
  Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, and
  frame embedding protections.
- Logs must redact credentials, authorization headers, cookies, tokens, secrets,
  and unnecessary personal data.
- Production secrets must be loaded from a secret manager with OIDC or another
  short-lived identity flow. Long-lived secrets must not be committed.
- Tokens and data stores must follow least privilege, including separate
  read-only credentials for read paths when supported.

## Required automated checks

- Gitleaks secret scanning runs in CI.
- CodeQL runs for JavaScript and TypeScript once application source exists.
- Dependency review blocks vulnerable dependency additions on pull requests.
- npm audit and CycloneDX SBOM generation run when an npm lockfile exists.
- Dependabot is configured for GitHub Actions and npm manifests.
