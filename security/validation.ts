// security/validation.ts — Zod schemas + safe parsing helper.
// Validate AT THE BOUNDARY (route handlers, server actions). Never trust client input.

import { z } from "zod";

export const Email = z.string().trim().toLowerCase().email().max(254);

export const Password = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(128)
  .refine((p) => /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p), {
    message: "Password must contain upper, lower, digit and symbol",
  });

export const Uuid = z.string().uuid();
export const SafeString = z.string().trim().min(1).max(1000);

export const SignInInput = z.object({ email: Email, password: Password });

export const PaginationQuery = z.object({
  cursor: z.string().max(128).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/** Strip control characters that have no business in user-supplied text. */
export function stripControlChars(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
}

export class ValidationError extends Error {
  status = 400 as const;
  constructor(public issues: z.ZodIssue[]) {
    super("ValidationError");
  }
}

/** Parse JSON body safely with size cap (prevents DoS via huge payloads). */
export async function parseJson<T>(req: Request, schema: z.ZodType<T>, maxBytes = 64 * 1024): Promise<T> {
  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > maxBytes) throw new ValidationError([{ code: "custom", message: "Payload too large", path: [] }]);
  const text = await req.text();
  if (text.length > maxBytes) throw new ValidationError([{ code: "custom", message: "Payload too large", path: [] }]);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ValidationError([{ code: "custom", message: "Invalid JSON", path: [] }]);
  }
  const result = schema.safeParse(raw);
  if (!result.success) throw new ValidationError(result.error.issues);
  return result.data;
}
