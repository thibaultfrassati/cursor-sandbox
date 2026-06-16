import { z } from "zod";

/**
 * Centralized input validation with Zod. All untrusted input (request bodies,
 * query params, form data) MUST pass through a schema before use — this is the
 * primary defense against injection and malformed-data bugs.
 */

/** Strong-ish password policy for credential flows (length-first). */
export const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(128, "Password must be at most 128 characters");

export const emailSchema = z.email().max(254).toLowerCase().trim();

/** Example: profile update payload. `.strict()` rejects unexpected keys. */
export const profileUpdateSchema = z
  .object({
    displayName: z.string().min(1).max(80).trim(),
    bio: z.string().max(500).trim().optional(),
    website: z.url().max(2048).optional(),
  })
  .strict();

export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: Record<string, string[]> };

/**
 * Parse untrusted input and return a flat, client-safe error map on failure.
 * Never leak raw input back to the caller.
 */
export function validate<T>(
  schema: z.ZodType<T>,
  input: unknown,
): ValidationResult<T> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };

  const errors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_";
    (errors[key] ??= []).push(issue.message);
  }
  return { ok: false, errors };
}

/** Safely read and validate a JSON request body. */
export async function parseJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<ValidationResult<T>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, errors: { _: ["Invalid JSON body"] } };
  }
  return validate(schema, raw);
}
