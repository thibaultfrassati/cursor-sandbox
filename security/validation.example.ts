/**
 * src/lib/validation.ts — Validation Zod stricte pour TOUTE entrée
 * (Server Action, Route Handler, webhook). Sortie typée + erreur uniforme.
 */
import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email().max(254);

export const passwordSchema = z
  .string()
  .min(12, "12 caractères minimum")
  .max(128)
  .refine((p) => /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p), {
    message: "Doit contenir maj, min et chiffre",
  });

export const slugSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/, "slug: a-z, 0-9, tiret uniquement");

export const idSchema = z.string().uuid();

/**
 * Wrapper standardisé pour Server Actions / Route Handlers.
 *
 *   const data = parseOrThrow(emailSchema, formData.get("email"));
 */
export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    // Pas de leak des stack/message internes vers le client.
    throw new ValidationError("Invalid input", result.error.flatten());
  }
  return result.data;
}

export class ValidationError extends Error {
  constructor(message: string, public details: unknown) {
    super(message);
    this.name = "ValidationError";
  }
}
