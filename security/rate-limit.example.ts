/**
 * src/lib/rate-limit.ts — Rate limiting + anti-bruteforce.
 *
 * Implémentation : sliding window via Upstash Redis (serverless friendly).
 * Préset "auth" : 5 tentatives / 15 min / (IP + email_hash).
 */
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";

const redis = Redis.fromEnv();

export const limits = {
  // API publique générale
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, "1 m"),
    analytics: true,
    prefix: "rl:api",
  }),
  // Login : anti-bruteforce
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "15 m"),
    analytics: true,
    prefix: "rl:auth",
  }),
  // Forgot password : anti-énumération + anti-spam
  forgot: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "1 h"),
    analytics: true,
    prefix: "rl:forgot",
  }),
};

/** Hash d'email pour la clé du rate-limit (pas de PII en clair en cache). */
export function hashEmail(email: string): string {
  return createHash("sha256").update(email.toLowerCase().trim()).digest("hex");
}

/** Récupère l'IP client en respectant les proxys de confiance. */
export function getClientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "0.0.0.0"
  );
}
