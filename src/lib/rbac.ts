/**
 * Role-Based Access Control (RBAC) — deny by default.
 *
 * Every permission check starts from "no access". A subject is only granted a
 * permission if its role explicitly maps to it. Unknown roles resolve to the
 * empty permission set.
 */

export const ROLES = ["guest", "user", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "profile:read",
  "profile:write",
  "admin:read",
  "admin:write",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

/**
 * Permission matrix. Roles are NOT hierarchical by magic — each role lists
 * exactly what it can do, so escalations are always explicit and auditable.
 */
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  guest: [],
  user: ["profile:read", "profile:write"],
  admin: ["profile:read", "profile:write", "admin:read", "admin:write"],
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Normalize any untrusted role value to a safe, known role. */
export function toRole(value: unknown): Role {
  return isRole(value) ? value : "guest";
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function can(role: unknown, permission: Permission): boolean {
  return hasPermission(toRole(role), permission);
}

/** Throws when the subject lacks the permission (use to guard server actions). */
export function assertPermission(role: unknown, permission: Permission): void {
  if (!can(role, permission)) {
    throw new ForbiddenError(`Missing permission: ${permission}`);
  }
}

export class ForbiddenError extends Error {
  readonly status = 403 as const;
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}
