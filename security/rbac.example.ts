/**
 * src/lib/auth/rbac.ts — RBAC central, deny-by-default.
 *
 * Usage côté serveur (Server Action / Route Handler / RSC) :
 *
 *   const session = await auth();
 *   requirePermission(session, "post:delete");
 *
 * Toute permission absente du mapping => refus.
 */
import { forbidden, unauthorized } from "next/navigation";
import type { Session } from "next-auth";

export type Role = "user" | "editor" | "admin";
export type Permission =
  | "post:read"
  | "post:create"
  | "post:update"
  | "post:delete"
  | "user:list"
  | "user:impersonate";

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  user:   new Set(["post:read"]),
  editor: new Set(["post:read", "post:create", "post:update"]),
  admin:  new Set([
    "post:read", "post:create", "post:update", "post:delete",
    "user:list", "user:impersonate",
  ]),
};

export function hasPermission(
  session: Session | null,
  permission: Permission,
): boolean {
  if (!session?.user) return false;
  const role = (session.user as { role?: Role }).role ?? "user";
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

/**
 * Throw vers les pages Next 401/403 (App Router 15+).
 * Ne JAMAIS renvoyer 404 silencieux : on veut traces + audit.
 */
export function requirePermission(
  session: Session | null,
  permission: Permission,
): asserts session is Session {
  if (!session?.user) unauthorized();
  if (!hasPermission(session, permission)) forbidden();
}
