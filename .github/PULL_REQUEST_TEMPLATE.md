## What & why

<!-- Short description, linked issue. -->

## Security checklist (OWASP Top 10:2021)

- [ ] **A01** New endpoint has explicit `requireRole()` / authz, or is in `PUBLIC_PREFIXES`
- [ ] **A03** All inputs parsed by Zod with size cap; no string-built SQL; no `dangerouslySetInnerHTML`
- [ ] **A05** No relaxation of CSP / HSTS / cookie flags
- [ ] **A07** Auth changes preserve PKCE+state+nonce, rate limit, and session lifetime
- [ ] **A08** Lockfiles updated; no unpinned GH Action by SHA
- [ ] **A09** No PII / secrets / full JWT in logs or error payloads
- [ ] **A10** Outbound HTTP goes through SSRF-safe wrapper

## Tests

- [ ] Unit / integration cover the happy path
- [ ] Authz tests cover 401 (unauth), 403 (wrong role), 200 (right role)

## Rollout

- [ ] Feature flag / kill switch documented
- [ ] Rollback plan documented
