import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import { authorize, type Role } from "../../../lib/rbac";
import { createUserSchema, parseJson } from "../../../lib/validation";
import { rateLimit, clientKey } from "../../../lib/rate-limit";
import { logger } from "../../../lib/logger";

/**
 * Modèle d'endpoint sensible — défense en profondeur :
 *   1. Rate limiting (anti-bruteforce)
 *   2. Authentification (deny if anonyme)
 *   3. Autorisation explicite (RBAC deny by default)
 *   4. Validation Zod du corps
 *   5. Logs sans PII/credentials
 */
export async function POST(request: Request) {
  // 1) Rate limit par IP + route
  const rl = rateLimit(clientKey(request, "create-user"), 5, 60_000);
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too Many Requests" },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  // 2) Authentification
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 3) Autorisation explicite (lève 403 si refusé)
  const role = (session.user as { role?: Role }).role;
  try {
    authorize(role, "user:write");
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 4) Validation stricte du corps
  const body = await request.json().catch(() => null);
  const parsed = parseJson(createUserSchema, body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Invalid input", issues: parsed.errors },
      { status: 422 },
    );
  }

  // 5) Log masqué (email partiellement caviardé, aucun secret)
  logger.info("user.create", { actor: session.user.email, payload: parsed.data });

  // ... persistance via requêtes paramétrées / ORM ...

  return NextResponse.json({ ok: true }, { status: 201 });
}
