import NextAuth, { type NextAuthConfig } from "next-auth";

import { env, isOidcConfigured, isProd } from "@/lib/env";
import { toRole, type Role } from "@/lib/rbac";

/**
 * Auth.js v5 (NextAuth) configuration — secure by default.
 *
 * - Sessions are stateless JWTs encrypted with AUTH_SECRET.
 * - Cookies are httpOnly, SameSite=Lax and Secure in production (`__Secure-`
 *   / `__Host-` prefixes are applied automatically by Auth.js).
 * - A `role` claim is propagated into the session for RBAC checks.
 * - Built-in CSRF protection is enabled for the auth routes.
 */

const providers: NextAuthConfig["providers"] = [];

// Generic OpenID Connect provider (Auth0, Keycloak, Entra ID, Okta, ...).
// Only registered when fully configured — no half-configured auth surface.
if (isOidcConfigured) {
  providers.push({
    id: "oidc",
    name: "OpenID Connect",
    type: "oidc",
    issuer: env.AUTH_OIDC_ISSUER!,
    clientId: env.AUTH_OIDC_CLIENT_ID!,
    clientSecret: env.AUTH_OIDC_CLIENT_SECRET!,
    // Request the least scopes needed (principle of least privilege).
    authorization: { params: { scope: "openid email profile" } },
    checks: ["pkce", "state", "nonce"],
  });
}

export const authConfig: NextAuthConfig = {
  trustHost: true,
  secret: env.AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8h absolute session lifetime
    updateAge: 60 * 30, // rotate at most every 30 min
  },
  useSecureCookies: isProd,
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: isProd,
      },
    },
  },
  pages: {
    // Avoid leaking provider internals in default error screens.
    error: "/auth/error",
  },
  providers,
  callbacks: {
    // Persist a normalized role on the token (deny-by-default -> "guest").
    jwt({ token, profile }) {
      if (profile) {
        const claimedRole = (profile as { role?: unknown }).role;
        token.role = toRole(claimedRole);
      }
      if (!token.role) token.role = "guest";
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = toRole(token.role);
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

declare module "next-auth" {
  interface Session {
    user: {
      role: Role;
    } & import("next-auth").DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role?: Role;
  }
}
