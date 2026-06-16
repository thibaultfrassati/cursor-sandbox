/**
 * src/lib/csrf.ts — Protection CSRF pour Route Handlers /api/*.
 *
 * Stratégie :
 * - Server Actions Next 15 : protection CSRF native (token signé) → rien à faire.
 * - Route Handlers POST/PUT/PATCH/DELETE : double-submit cookie + verif Origin.
 */
import { NextRequest, NextResponse } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

export function csrfGuard(req: NextRequest): NextResponse | null {
  if (SAFE_METHODS.has(req.method)) return null;

  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");

  const source = origin ?? (referer ? new URL(referer).origin : null);
  if (!source || !ALLOWED_ORIGINS.includes(source)) {
    return NextResponse.json(
      { error: "CSRF: origin not allowed" },
      { status: 403 },
    );
  }

  // Double-submit cookie : header X-CSRF-Token doit matcher le cookie.
  const cookieToken = req.cookies.get("csrf-token")?.value;
  const headerToken = req.headers.get("x-csrf-token");
  if (!cookieToken || !headerToken || !timingSafeEqual(cookieToken, headerToken)) {
    return NextResponse.json(
      { error: "CSRF: token mismatch" },
      { status: 403 },
    );
  }

  return null;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
