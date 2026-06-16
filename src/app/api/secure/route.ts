import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { isSameOriginRequest } from "@/lib/csrf";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";
import { can } from "@/lib/rbac";
import { clientIp, rateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { parseJsonBody, profileUpdateSchema } from "@/lib/validation";

export const runtime = "nodejs";

function trustedOrigins(): string[] {
  const fromEnv = env.TRUSTED_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean) ?? [];
  if (env.AUTH_URL) fromEnv.push(new URL(env.AUTH_URL).origin);
  return fromEnv;
}

/**
 * GET /api/secure — requires an authenticated session.
 * (Middleware already denies unauthenticated requests; we re-check here as
 * defense in depth, never trusting a single layer.)
 */
export const GET = auth((req) => {
  if (!req.auth?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, role: req.auth.user.role });
});

/**
 * POST /api/secure — explicit authz + RBAC + CSRF + rate limit + Zod.
 */
export const POST = auth(async (req) => {
  // 1) Authentication (deny by default).
  if (!req.auth?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2) Anti-bruteforce / abuse: rate limit per user (fallback to IP).
  const key = `secure:${req.auth.user.email ?? clientIp(req.headers)}`;
  const rl = rateLimit(key, { limit: 10, windowMs: 60_000 });
  if (!rl.success) {
    logger.warn("rate_limit_exceeded", { route: "/api/secure" });
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: rateLimitHeaders(rl) },
    );
  }

  // 3) CSRF: reject cross-origin mutating requests.
  if (!isSameOriginRequest(req, trustedOrigins())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 4) Authorization: explicit permission check (RBAC).
  if (!can(req.auth.user.role, "profile:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 5) Input validation: never trust the body.
  const parsed = await parseJsonBody(req, profileUpdateSchema);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.errors },
      { status: 422, headers: rateLimitHeaders(rl) },
    );
  }

  logger.info("profile_updated", { route: "/api/secure" });
  return NextResponse.json(
    { ok: true, data: parsed.data },
    { headers: rateLimitHeaders(rl) },
  );
});
