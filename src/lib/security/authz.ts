/**
 * Contrôle d'accès basé sur les rôles (RBAC) — DENY BY DEFAULT.
 *
 * Tout accès est refusé sauf autorisation explicite. À utiliser au début de
 * chaque endpoint sensible (route handler, server action, API route).
 *
 * Référence OWASP A01:2021 — Broken Access Control.
 */
import { auth } from "@/auth";

export type Role = "admin" | "user" | "service";

/** Hiérarchie des rôles : un rôle hérite des permissions des rôles inférieurs. */
const ROLE_RANK: Record<Role, number> = {
  service: 0,
  user: 1,
  admin: 2,
};

export interface AuthContext {
  userId: string;
  role: Role;
}

export class AuthorizationError extends Error {
  /** 401 = non authentifié, 403 = authentifié mais non autorisé. */
  constructor(public readonly status: 401 | 403, message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}

/**
 * Exige une session authentifiée. Lève AuthorizationError(401) sinon.
 */
export async function requireSession(): Promise<AuthContext> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!session || !userId) {
    throw new AuthorizationError(401, "Authentification requise.");
  }
  const role = (session.user?.role as Role) ?? "user";
  return { userId, role };
}

/**
 * Exige au minimum le rôle `minRole`. Deny by default.
 *
 * @example
 *   export async function POST() {
 *     const ctx = await requireRole("admin"); // 403 si non-admin
 *     ...
 *   }
 */
export async function requireRole(minRole: Role): Promise<AuthContext> {
  const ctx = await requireSession();
  if (ROLE_RANK[ctx.role] < ROLE_RANK[minRole]) {
    throw new AuthorizationError(403, `Rôle insuffisant : '${minRole}' requis.`);
  }
  return ctx;
}

/**
 * Autorisation au niveau ressource (ownership). Empêche l'IDOR :
 * un utilisateur ne peut agir que sur ses ressources, sauf admin.
 */
export function assertOwnership(ctx: AuthContext, resourceOwnerId: string): void {
  if (ctx.role === "admin") return;
  if (ctx.userId !== resourceOwnerId) {
    throw new AuthorizationError(403, "Accès interdit à cette ressource.");
  }
}
