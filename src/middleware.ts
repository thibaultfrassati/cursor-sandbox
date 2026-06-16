import { NextResponse, type NextRequest } from "next/server";
import { securityHeaders } from "@/lib/security/headers";

/**
 * Middleware Edge : applique les en-têtes de sécurité + un nonce CSP par requête.
 *
 * Note d'authz : la véritable autorisation est appliquée côté route/handler
 * en *deny by default* (voir `lib/security/authz.ts`). Ce middleware n'effectue
 * qu'un filtrage grossier et ne remplace PAS le contrôle d'accès serveur.
 */
export function middleware(request: NextRequest) {
  const isProd = process.env.NODE_ENV === "production";

  // Nonce cryptographiquement aléatoire pour la CSP de cette requête.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });

  for (const [key, value] of Object.entries(securityHeaders({ nonce, isProd }))) {
    response.headers.set(key, value);
  }

  return response;
}

export const config = {
  // Exclut les assets statiques ; couvre toutes les pages/API.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
