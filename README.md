# cursor-sandbox

Repository for Cursor. Sandbox to test AI

## Security baseline

This sandbox includes repository-level security controls:

- secret scanning with Gitleaks
- CodeQL SAST for JavaScript and TypeScript when source files exist
- dependency review, npm audit, SBOM generation, and Dependabot
- tracked `.env.example` placeholders with local secret files ignored

See [SECURITY.md](SECURITY.md) and
[docs/security-baseline.md](docs/security-baseline.md) before adding
application code or endpoints.
