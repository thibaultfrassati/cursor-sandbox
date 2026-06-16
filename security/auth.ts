// security/auth.ts — Auth.js v5 (NextAuth) + OIDC + hardened sessions.
// Usage:
//   import { handlers, auth, signIn, signOut } from "@/security/auth";
//   export const { GET, POST } = handlers;

import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";

const isProd = process.env.NODE_ENV === "production";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export const authConfig: NextAuthConfig = {
  secret: requireEnv("AUTH_SECRET"),
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
    updateAge: 60 * 15,
  },
  useSecureCookies: isProd,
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
  providers: [
    {
      id: "oidc",
      name: "OIDC",
      type: "oidc",
      issuer: requireEnv("OIDC_ISSUER"),
      clientId: requireEnv("OIDC_CLIENT_ID"),
      clientSecret: requireEnv("OIDC_CLIENT_SECRET"),
      checks: ["pkce", "state", "nonce"],
      authorization: { params: { scope: "openid email profile" } },
    },
  ],
  callbacks: {
    async jwt({ token, profile }) {
      if (profile) {
        const roles =
          (profile as { roles?: string[]; "https://app/roles"?: string[] }).roles ??
          (profile as Record<string, unknown>)["https://app/roles"] ??
          [];
        token.roles = Array.isArray(roles) ? roles : [];
        token.sub = (profile as { sub?: string }).sub ?? token.sub;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.sub as string,
        roles: (token.roles as string[]) ?? [],
      };
      return session;
    },
    async authorized({ auth }) {
      return !!auth?.user;
    },
  },
  events: {
    async signIn({ user }) {
      console.info("auth.signin", { userId: user.id });
    },
    async signOut(message) {
      const userId =
        "token" in message ? message.token?.sub : message.session?.userId;
      console.info("auth.signout", { userId });
    },
  },
  logger: {
    error(error) {
      console.error("auth.error", { name: error.name, message: error.message });
    },
    warn(code) {
      console.warn("auth.warn", { code });
    },
    debug() {},
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

declare module "next-auth" {
  interface Session {
    user: { id: string; email?: string | null; name?: string | null; roles: string[] };
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    roles?: string[];
  }
}
