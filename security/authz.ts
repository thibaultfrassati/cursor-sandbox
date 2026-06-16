// security/authz.ts — RBAC + deny-by-default authorisation helpers.

import type { NextRequest } from "next/server";
import { auth } from "./auth";

export type Role = "admin" | "editor" | "viewer";

export interface AuthzDecision {
  allow: boolean;
  status: 200 | 401 | 403;
  reason?: string;
}

const ROUTE_POLICY: Array<{ prefix: string; roles: Role[] }> = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/api/admin", roles: ["admin"] },
  { prefix: "/api/internal", roles: ["admin", "editor"] },
  { prefix: "/account", roles: ["admin", "editor", "viewer"] },
];

const PUBLIC_PREFIXES = ["/api/auth", "/api/health"];

export async function authzCheck(req: NextRequest): Promise<AuthzDecision> {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return { allow: true, status: 200 };
  }

  const session = await auth();
  if (!session?.user) {
    return { allow: false, status: 401, reason: "Unauthenticated" };
  }

  const policy = ROUTE_POLICY.find((p) => pathname.startsWith(p.prefix));
  if (!policy) {
    return { allow: false, status: 403, reason: "No policy matched (deny by default)" };
  }

  const userRoles = (session.user.roles ?? []) as Role[];
  const ok = policy.roles.some((r) => userRoles.includes(r));
  return ok
    ? { allow: true, status: 200 }
    : { allow: false, status: 403, reason: "Insufficient role" };
}

/** Server-side guard for Route Handlers / Server Actions. */
export async function requireRole(...roles: Role[]) {
  const session = await auth();
  if (!session?.user) throw new HttpError(401, "Unauthenticated");
  const userRoles = (session.user.roles ?? []) as Role[];
  if (!roles.some((r) => userRoles.includes(r))) {
    throw new HttpError(403, "Forbidden");
  }
  return session.user;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
