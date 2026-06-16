import "server-only";
import { auth } from "@/auth";

/**
 * Contrôle d'accès centralisé — TypeScript strict, AUCUN `any`.
 *
 * Objectif sécurité (OWASP A01 — Broken Access Control / IDOR) :
 *  - `requireSession`  : authentification obligatoire (deny by default).
 *  - `requireRole`     : autorisation par rôle (RBAC).
 *  - `assertCanAccess` : contrôle d'APPARTENANCE (ownership) — empêche qu'un
 *                        utilisateur authentifié lise la ressource d'un autre
 *                        via son identifiant dans l'URL (ex. /api/orders/{id}).
 *
 * Détail défensif : pour une ressource non possédée OU inexistante, on renvoie
 * 404 (et non 403) afin de NE PAS divulguer l'existence de la ressource
 * (anti-énumération). Les admins peuvent passer outre l'ownership.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Role = "user" | "admin";

export interface SessionUser {
  readonly id: string;
  readonly email: string;
  readonly role: Role;
}

export interface AuthSession {
  readonly user: SessionUser;
}

/** Toute ressource soumise à un contrôle d'appartenance expose son propriétaire. */
export interface OwnedResource {
  readonly id: string;
  readonly ownerId: string;
}

/** Charge une ressource par identifiant ; `null` si introuvable. */
export type ResourceLoader<T extends OwnedResource> = (
  id: string,
) => Promise<T | null>;

// ---------------------------------------------------------------------------
// Erreurs HTTP typées (convertibles en Response côté route)
// ---------------------------------------------------------------------------

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }

  toResponse(): Response {
    return Response.json({ error: this.message }, { status: this.status });
  }
}

export const Unauthorized = (): HttpError => new HttpError(401, "Unauthorized");
export const Forbidden = (): HttpError => new HttpError(403, "Forbidden");
export const NotFound = (): HttpError => new HttpError(404, "Not Found");

// ---------------------------------------------------------------------------
// Garde de type (narrowing sans `any` : on part de `unknown`)
// ---------------------------------------------------------------------------

function isRole(value: unknown): value is Role {
  return value === "user" || value === "admin";
}

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const user = (value as { user?: unknown }).user;
  if (typeof user !== "object" || user === null) {
    return false;
  }
  const candidate = user as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.email === "string" &&
    isRole(candidate.role)
  );
}

// ---------------------------------------------------------------------------
// Authentification / autorisation
// ---------------------------------------------------------------------------

/** Renvoie la session valide ou lève 401 — deny by default. */
export async function requireSession(): Promise<AuthSession> {
  const session: unknown = await auth();
  if (!isAuthSession(session)) {
    throw Unauthorized();
  }
  return session;
}

/** Exige l'un des rôles autorisés (RBAC). Lève 401 si non authentifié, 403 sinon. */
export async function requireRole(...allowed: readonly Role[]): Promise<AuthSession> {
  const session = await requireSession();
  if (!allowed.includes(session.user.role)) {
    throw Forbidden();
  }
  return session;
}

/**
 * Cœur du correctif IDOR (logique pure, testable sans I/O).
 * Lève 404 si la ressource est absente OU n'appartient pas à l'utilisateur
 * (sauf admin). Renvoie la ressource typée en cas de succès.
 */
export function assertCanAccess<T extends OwnedResource>(
  session: AuthSession,
  resource: T | null,
): T {
  if (resource === null) {
    throw NotFound();
  }
  const { user } = session;
  const isOwner = resource.ownerId === user.id;
  const isAdmin = user.role === "admin";
  if (!isOwner && !isAdmin) {
    // 404 plutôt que 403 : ne pas révéler l'existence de la ressource.
    throw NotFound();
  }
  return resource;
}

/**
 * Helper de bout en bout pour un endpoint sensible :
 * authentifie, charge la ressource, et vérifie l'appartenance.
 */
export async function requireOwnedResource<T extends OwnedResource>(
  loader: ResourceLoader<T>,
  id: string,
): Promise<{ session: AuthSession; resource: T }> {
  const session = await requireSession();
  const resource = await loader(id);
  return { session, resource: assertCanAccess(session, resource) };
}

// ---------------------------------------------------------------------------
// Exemple d'usage — app/api/orders/[id]/route.ts (à adapter)
// ---------------------------------------------------------------------------
//
// import { requireOwnedResource, HttpError } from "@/lib/authz";
// import { getOrderById } from "@/lib/orders"; // (id) => Promise<Order | null>
//
// export async function GET(
//   _req: Request,
//   { params }: { params: Promise<{ id: string }> }, // Next.js 15 : params async
// ) {
//   const { id } = await params;
//   try {
//     const { resource } = await requireOwnedResource(getOrderById, id);
//     return Response.json(resource);
//   } catch (err) {
//     if (err instanceof HttpError) return err.toResponse();
//     throw err;
//   }
// }
