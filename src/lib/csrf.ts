/**
 * CSRF defense for custom (non-Auth.js) state-changing endpoints.
 *
 * Auth.js v5 already protects its own sign-in/out routes with a double-submit
 * CSRF token. For your own POST/PUT/PATCH/DELETE handlers, combine:
 *   1. SameSite=Lax/Strict cookies (set in `src/auth.ts`), and
 *   2. an Origin/Referer allow-list check (defense in depth).
 *
 * This module provides the Origin check and a stateless double-submit token
 * helper based on the Web Crypto API (Edge-runtime compatible).
 */

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Verifies the request Origin against an allow-list. Returns true for safe
 * (non-mutating) methods. Deny-by-default: a missing/foreign Origin on a
 * mutating request is rejected.
 */
export function isSameOriginRequest(
  request: Request,
  allowedOrigins: readonly string[],
): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return true;

  const origin = request.headers.get("origin");
  if (origin && allowedOrigins.includes(origin)) return true;

  // Fall back to Referer when Origin is absent (some same-origin form posts).
  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      return allowedOrigins.includes(refOrigin);
    } catch {
      return false;
    }
  }

  return false;
}

/** Constant-time string comparison to avoid timing oracles on tokens. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Generates a cryptographically strong, URL-safe random token. */
export function generateCsrfToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Validates a double-submit token: the value sent in a header must equal the
 * value stored in the cookie. Both must be present and non-empty.
 */
export function verifyDoubleSubmit(
  cookieToken: string | undefined,
  headerToken: string | null,
): boolean {
  if (!cookieToken || !headerToken) return false;
  return timingSafeEqual(cookieToken, headerToken);
}
