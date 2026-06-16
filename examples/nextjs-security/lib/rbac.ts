/**
 * RBAC minimal — autorisation **deny by default**.
 * OWASP A01 (Broken Access Control).
 *
 * Toute permission absente de la matrice est refusée. Les endpoints sensibles
 * DOIVENT appeler `authorize()` explicitement (jamais d'accès implicite).
 */

export type Role = "admin" | "editor" | "user";

export type Permission =
  | "user:read"
  | "user:write"
  | "billing:read"
  | "billing:write"
  | "admin:access";

// Matrice explicite rôle → permissions. Rien n'est accordé par défaut.
const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  admin: new Set([
    "user:read",
    "user:write",
    "billing:read",
    "billing:write",
    "admin:access",
  ]),
  editor: new Set(["user:read", "user:write", "billing:read"]),
  user: new Set(["user:read"]),
};

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false; // deny by default
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

/** Lève une erreur 403 si la permission est absente. À utiliser côté serveur. */
export function authorize(role: Role | undefined, permission: Permission): void {
  if (!can(role, permission)) {
    const err = new Error("Forbidden") as Error & { status?: number };
    err.status = 403;
    throw err;
  }
}
