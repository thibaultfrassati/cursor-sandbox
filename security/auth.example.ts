/**
 * src/auth.ts — Configuration Auth.js v5 (NextAuth) sécurisée par défaut.
 *
 * Choix clés :
 * - OIDC provider (pas de mots de passe géré en interne quand possible).
 * - Session JWT signée + rotation, durée courte (1h) + refresh côté provider.
 * - Cookies : __Secure-/__Host- prefix, SameSite=Lax, HttpOnly, Secure.
 * - Callbacks `signIn`, `jwt`, `session` : enrichissement role + claims contrôlés.
 */
import NextAuth, { type NextAuthConfig } from "next-auth";
import type { Provider } from "next-auth/providers";

const oidcProvider: Provider = {
  id: "oidc",
  name: "OIDC",
  type: "oidc",
  issuer: process.env.AUTH_OIDC_ISSUER,
  clientId: process.env.AUTH_OIDC_CLIENT_ID,
  clientSecret: process.env.AUTH_OIDC_CLIENT_SECRET,
  authorization: {
    params: {
      scope: "openid email profile",
      // PKCE : automatique côté Auth.js v5 pour OIDC.
    },
  },
  checks: ["pkce", "state", "nonce"],
};

export const authConfig: NextAuthConfig = {
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  secret: process.env.AUTH_SECRET, // 32 bytes base64, rotation 90j

  session: {
    strategy: "jwt",
    maxAge: 60 * 60,      // 1h
    updateAge: 15 * 60,   // refresh JWT toutes les 15 min
  },

  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production"
        ? "__Secure-authjs.session-token"
        : "authjs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    csrfToken: {
      name: process.env.NODE_ENV === "production"
        ? "__Host-authjs.csrf-token"
        : "authjs.csrf-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },

  providers: [oidcProvider],

  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email_verified) return false; // exige email vérifié
      return true;
    },
    async jwt({ token, profile, account }) {
      if (account && profile) {
        // N'inscrire QUE les claims nécessaires (principe du moindre privilège).
        token.sub = profile.sub as string;
        token.email = profile.email as string;
        token.role = (profile as { role?: string }).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        ...session.user,
        id: token.sub!,
        role: (token.role as string) ?? "user",
      };
      return session;
    },
    authorized({ auth, request }) {
      const isProtected = request.nextUrl.pathname.startsWith("/app");
      if (isProtected) return Boolean(auth?.user);
      return true;
    },
  },

  events: {
    async signIn(msg) {
      // Log auth sans PII : pas d'email en clair.
      console.info("[auth] signIn", { userId: msg.user?.id, ts: Date.now() });
    },
    async signOut(msg) {
      console.info("[auth] signOut", {
        userId: "user" in (msg ?? {}) ? (msg as { user?: { id?: string } }).user?.id : undefined,
        ts: Date.now(),
      });
    },
  },

  // Pages custom => éviter l'énumération via messages d'erreur génériques.
  pages: { signIn: "/login", error: "/login" },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
