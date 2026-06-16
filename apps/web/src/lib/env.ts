import { z } from "zod";

/**
 * Validation centralisée des variables d'environnement.
 * Échoue au démarrage (fail-fast) plutôt qu'à l'exécution si une variable
 * critique est manquante ou malformée — pilier "sécurité by design".
 */
const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
    .default("info"),
  // Exemple de secret applicatif. Ne jamais committer la vraie valeur :
  // utiliser .env.local (gitignored) ou un secret store (Vault, SSM, etc.).
  APP_SECRET: z.string().min(16).optional(),
});

const publicSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("Agentic Web Platform"),
});

function formatErrors(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
}

const parsedServer = serverSchema.safeParse(process.env);
if (!parsedServer.success) {
  throw new Error(
    `Variables d'environnement serveur invalides:\n${formatErrors(parsedServer.error)}`,
  );
}

const parsedPublic = publicSchema.safeParse(process.env);
if (!parsedPublic.success) {
  throw new Error(
    `Variables d'environnement publiques invalides:\n${formatErrors(parsedPublic.error)}`,
  );
}

export const env = {
  ...parsedServer.data,
  ...parsedPublic.data,
} as const;

export type Env = typeof env;
