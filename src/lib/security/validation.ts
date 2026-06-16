/**
 * Validation et sanitisation des entrées avec Zod.
 *
 * Règle : aucune donnée externe (body, query, params, headers, webhooks) n'est
 * utilisée avant d'avoir traversé un schéma Zod. Référence OWASP A03:2021 (Injection).
 */
import { z, type ZodError, type ZodType } from "zod";

export class ValidationError extends Error {
  public readonly status = 400 as const;
  constructor(public readonly issues: ZodError["issues"]) {
    super("Données invalides.");
    this.name = "ValidationError";
  }
}

/**
 * Valide `data` contre `schema`. Lève ValidationError(400) si invalide.
 * Ne renvoie jamais la valeur brute non validée.
 */
export function validate<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }
  return result.data;
}

/** Valide le corps JSON d'une Request de façon sûre. */
export async function validateJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ValidationError([
      { code: "custom", message: "Corps JSON invalide.", path: [] } as ZodError["issues"][number],
    ]);
  }
  return validate(schema, body);
}

// --- Briques réutilisables ---------------------------------------------------

/** Chaîne bornée + trim (anti-DoS par charge utile excessive). */
export const boundedString = (max = 255) => z.string().trim().min(1).max(max);

export const emailSchema = z.string().trim().toLowerCase().email().max(254);

/**
 * Politique de mot de passe (si auth locale) : 12+ caractères, mélange.
 * NB : préférer l'OIDC ; ceci ne sert que pour les flux locaux résiduels.
 */
export const passwordSchema = z
  .string()
  .min(12, "12 caractères minimum.")
  .max(128)
  .regex(/[a-z]/, "Doit contenir une minuscule.")
  .regex(/[A-Z]/, "Doit contenir une majuscule.")
  .regex(/[0-9]/, "Doit contenir un chiffre.")
  .regex(/[^A-Za-z0-9]/, "Doit contenir un caractère spécial.");
