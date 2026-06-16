import { z } from "zod";

/**
 * Validation/sanitisation des entrées avec Zod.
 * OWASP A03 (Injection) — ne jamais faire confiance aux entrées client.
 */

// `.strict()` rejette les champs inconnus (mass assignment / pollution).
export const createUserSchema = z
  .object({
    email: z.string().email().max(254).toLowerCase().trim(),
    displayName: z.string().min(1).max(80).trim(),
    role: z.enum(["admin", "editor", "user"]).default("user"),
  })
  .strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;

/**
 * Parse + valide un corps JSON inconnu. Renvoie un résultat discriminé
 * plutôt que de lever, pour un mapping HTTP propre côté handler.
 */
export function parseJson<T>(
  schema: z.ZodType<T>,
  data: unknown,
): { ok: true; data: T } | { ok: false; errors: z.ZodIssue[] } {
  const result = schema.safeParse(data);
  if (result.success) return { ok: true, data: result.data };
  return { ok: false, errors: result.error.issues };
}
