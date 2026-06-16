import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";

/**
 * Configuration Auth.js v5 — OIDC + sessions sécurisées.
 *
 * Principes appliqués :
 *  - Secret obligatoire (AUTH_SECRET) — l'app refuse de démarrer sinon.
 *  - Stratégie de session JWT chiffrée ; cookies `httpOnly` + `secure` + `sameSite`.
 *  - Le rôle (RBAC) est propagé du token vers la session pour l'authz serveur.
 *  - Moindre privilège : on ne demande que les scopes nécessaires.
 */

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`[auth] Variable d'environnement requise manquante : ${name}`);
  }
  return value;
}

const isProd = process.env.NODE_ENV === "production";

export const authConfig: NextAuthConfig = {
  secret: requireEnv("AUTH_SECRET"),
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8 h
    updateAge: 60 * 30, // rotation/refresh toutes les 30 min
  },
  providers: [
    {
      id: "oidc",
      name: "OIDC",
      type: "oidc",
      issuer: requireEnv("AUTH_OIDC_ISSUER"),
      clientId: requireEnv("AUTH_OIDC_CLIENT_ID"),
      clientSecret: requireEnv("AUTH_OIDC_CLIENT_SECRET"),
      // Moindre privilège : scopes strictement nécessaires.
      authorization: { params: { scope: "openid profile email" } },
      checks: ["pkce", "state", "nonce"], // anti-CSRF/replay OAuth
    },
  ],
  cookies: {
    sessionToken: {
      name: isProd ? "__Host-authjs.session-token" : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
  },
  callbacks: {
    // Propage le rôle issu de l'IdP (claim `roles`/`role`) dans le JWT.
    async jwt({ token, profile }) {
      if (profile) {
        const claimRole =
          (profile as Record<string, unknown>).role ??
          (Array.isArray((profile as Record<string, unknown>).roles)
            ? ((profile as Record<string, unknown>).roles as string[])[0]
            : undefined);
        token.role = (claimRole as string) ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) ?? "user";
      }
      return session;
    },
  },
  // Logs sans données sensibles : pas de dump de token/PII ici.
  logger: {
    error(error) {
      console.error("[auth][error]", error.name, error.message);
    },
    warn(code) {
      console.warn("[auth][warn]", code);
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
