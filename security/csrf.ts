// security/csrf.ts — Double-submit cookie CSRF protection for non-Auth.js routes.
// Auth.js already handles its own CSRF on /api/auth/*. Use this for custom mutating endpoints
// when you rely on cookies (NOT needed for pure Bearer-token APIs).

import { cookies } from "next/headers";

const CSRF_COOKIE = "__Host-csrf";
const CSRF_HEADER = "x-csrf-token";

function randomToken(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Issue/refresh a CSRF cookie. Call from a GET endpoint or layout. */
export async function issueCsrfToken(): Promise<string> {
  const token = randomToken();
  const store = await cookies();
  store.set(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 2,
  });
  return token;
}

/** Constant-time compare to prevent timing attacks. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Verify CSRF on mutating requests. Throws on failure. */
export async function assertCsrf(req: Request): Promise<void> {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return;

  const store = await cookies();
  const cookieToken = store.get(CSRF_COOKIE)?.value;
  const headerToken = req.headers.get(CSRF_HEADER);
  if (!cookieToken || !headerToken || !timingSafeEqual(cookieToken, headerToken)) {
    throw new Error("CSRF token mismatch");
  }
}
