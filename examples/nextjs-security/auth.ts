import NextAuth from "next-auth";

/**
 * Configuration Auth.js v5 avec un fournisseur OIDC générique.
 *
 * OWASP A02/A07 — sessions chiffrées, cookies durcis, secrets hors repo.
 */
const oidcProvider = {
  id: "oidc",
  name: "OIDC",
  type: "oidc" as const,
  issuer: process.env.OIDC_ISSUER,
  clientId: process.env.OIDC_CLIENT_ID,
  clientSecret: process.env.OIDC_CLIENT_SECRET,
  // Scopes minimaux nécessaires (moindre privilège).
  authorization: { params: { scope: "openid profile email" } },
  checks: ["pkce", "state", "nonce"] as ("pkce" | "state" | "nonce")[],
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Secret obligatoire : openssl rand -base64 32 (depuis le coffre).
  secret: process.env.AUTH_SECRET,
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  providers: [oidcProvider],

  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8 h
    updateAge: 60 * 30, // rotation glissante 30 min
  },

  // Cookies durcis : HttpOnly + SameSite=lax + Secure en prod.
  useSecureCookies: process.env.NODE_ENV === "production",

  callbacks: {
    // Récupère le rôle depuis le claim OIDC pour alimenter le RBAC.
    async jwt({ token, profile }) {
      if (profile && typeof profile === "object" && "role" in profile) {
        token.role = (profile as { role?: string }).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role =
          (token.role as string) ?? "user";
      }
      return session;
    },
  },
});
