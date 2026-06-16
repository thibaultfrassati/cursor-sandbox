import type { DefaultSession } from "next-auth";

/**
 * Étend les types Auth.js pour transporter le rôle RBAC dans la session/JWT.
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
  }
}
