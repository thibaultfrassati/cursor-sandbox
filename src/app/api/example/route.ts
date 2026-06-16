/**
 * Exemple de route API « secure by design » assemblant toutes les briques :
 * rate limit -> authz (deny by default) -> validation Zod -> logs masqués.
 *
 * À copier comme patron pour tout nouvel endpoint sensible.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, AuthorizationError } from "@/lib/security/authz";
import { validateJson, ValidationError, boundedString } from "@/lib/security/validation";
import { rateLimit, rateLimitHeaders } from "@/lib/security/rate-limit";
import { logger } from "@/lib/security/logger";

const BodySchema = z.object({
  title: boundedString(120),
  note: boundedString(2000).optional(),
});

function clientKey(request: Request): string {
  // En prod, dériver l'IP du header de confiance posé par le proxy (ex. x-real-ip).
  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for") ?? "unknown";
  return `example:${ip.split(",")[0].trim()}`;
}

export async function POST(request: Request) {
  // 1) Anti-bruteforce / anti-abus.
  const rl = rateLimit(clientKey(request), { limit: 20, windowMs: 60_000 });
  if (!rl.success) {
    return NextResponse.json(
      { error: "Trop de requêtes." },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  try {
    // 2) Authz explicite — deny by default.
    const ctx = await requireRole("user");

    // 3) Validation/sanitisation stricte des entrées.
    const data = await validateJson(request, BodySchema);

    // 4) Log sans PII/secret (le logger masque automatiquement).
    logger.info("example.created", { userId: ctx.userId, title: data.title });

    return NextResponse.json({ ok: true }, { status: 201, headers: rateLimitHeaders(rl) });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message, issues: err.issues }, { status: err.status });
    }
    logger.error("example.unexpected", { name: (err as Error)?.name });
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}
