import { z } from "zod";

/**
 * Runtime environment validation (fail-fast, secure-by-default).
 *
 * Secrets are NEVER hardcoded: they are read from the process environment,
 * which in production must be injected from a secret manager (Doppler / Vault /
 * cloud secret store), and in development from a local, git-ignored `.env`.
 *
 * Validation runs once at module load so a misconfigured deployment crashes
 * immediately instead of failing open at request time.
 */
const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  // Auth.js v5 — secret used to encrypt the JWT/session. Must be >= 32 bytes.
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters (use `openssl rand -base64 33`)"),

  // Canonical, trusted origin of the app. Used for cookie/redirect hardening.
  AUTH_URL: z.url().optional(),

  // OIDC provider (generic OpenID Connect — works with Auth0, Keycloak, Entra ID, ...).
  AUTH_OIDC_ISSUER: z.url().optional(),
  AUTH_OIDC_CLIENT_ID: z.string().min(1).optional(),
  AUTH_OIDC_CLIENT_SECRET: z.string().min(1).optional(),

  // Comma-separated list of trusted origins for CSRF/redirect allow-listing.
  TRUSTED_ORIGINS: z.string().optional(),
});

const parsed = serverSchema.safeParse(process.env);

if (!parsed.success) {
  // Never print the offending values — only the keys and the reason.
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;

export const isProd = env.NODE_ENV === "production";

/** OIDC is only considered configured when the full triplet is present. */
export const isOidcConfigured =
  Boolean(env.AUTH_OIDC_ISSUER) &&
  Boolean(env.AUTH_OIDC_CLIENT_ID) &&
  Boolean(env.AUTH_OIDC_CLIENT_SECRET);
