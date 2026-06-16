import { z } from 'zod';

/**
 * Validation stricte des variables d'environnement.
 * Échoue dès le boot si une variable obligatoire est absente ou invalide.
 * Référence : 12-factor app — config (https://12factor.net/config).
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  DATABASE_URL: z
    .string()
    .url()
    .optional()
    .describe("PostgreSQL connection string (requis dès l'étape 2)."),

  NEXTAUTH_SECRET: z.string().min(32).optional(),
  NEXTAUTH_URL: z.string().url().optional(),

  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),

  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().url().optional(),
  OTEL_SERVICE_NAME: z.string().default('web'),
});

export type Env = z.infer<typeof EnvSchema>;

function parseEnv(): Env {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const formatted = parsed.error.flatten().fieldErrors;
    console.error("❌ Variables d'environnement invalides:", formatted);
    throw new Error('Invalid environment variables');
  }
  return parsed.data;
}

export const env: Env = parseEnv();
