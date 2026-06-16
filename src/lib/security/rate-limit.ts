/**
 * Rate limiting / anti-bruteforce — fenêtre glissante (fixed window).
 *
 * Implémentation mémoire par défaut (best-effort, non distribuée). En production
 * multi-instances, brancher un store partagé (Redis/Upstash) via `RateLimitStore`.
 * Référence OWASP A07:2021 (Identification & Authentication Failures).
 */

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Timestamp (ms) de réinitialisation de la fenêtre. */
  reset: number;
}

export interface RateLimitOptions {
  /** Nombre de requêtes autorisées par fenêtre. */
  limit: number;
  /** Durée de la fenêtre en millisecondes. */
  windowMs: number;
}

interface Counter {
  count: number;
  reset: number;
}

const store = new Map<string, Counter>();

/**
 * Consomme une unité pour `key` (ex. `login:<ip>` ou `login:<email>`).
 * Retourne `success=false` quand la limite est dépassée.
 */
export function rateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.reset <= now) {
    const reset = now + options.windowMs;
    store.set(key, { count: 1, reset });
    return { success: true, limit: options.limit, remaining: options.limit - 1, reset };
  }

  entry.count += 1;
  const remaining = Math.max(0, options.limit - entry.count);
  return {
    success: entry.count <= options.limit,
    limit: options.limit,
    remaining,
    reset: entry.reset,
  };
}

/** Nettoyage périodique des compteurs expirés (évite la fuite mémoire). */
export function sweepExpired(now = Date.now()): void {
  for (const [key, entry] of store) {
    if (entry.reset <= now) store.delete(key);
  }
}

/** En-têtes standards à renvoyer côté HTTP. */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(Math.ceil((result.reset - Date.now()) / 1000)),
  };
}
