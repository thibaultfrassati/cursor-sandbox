/**
 * In-memory sliding-window rate limiter + anti-bruteforce helper.
 *
 * NOTE: this implementation is process-local and is suitable for a single
 * instance / development. For multi-instance production, back it with a shared
 * store (Redis / Upstash) using the same interface so call sites don't change.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch ms when the window resets. */
  reset: number;
  /** Seconds the client should wait before retrying (when blocked). */
  retryAfter: number;
};

export type RateLimitOptions = {
  /** Max requests allowed within the window. */
  limit: number;
  /** Window size in milliseconds. */
  windowMs: number;
};

/**
 * Counts a hit for `key` and reports whether it is within the allowed budget.
 * Deny-by-default semantics: malformed/empty keys are treated as a single
 * shared bucket so they cannot bypass limits.
 */
export function rateLimit(key: string, opts: RateLimitOptions): RateLimitResult {
  const safeKey = key && key.trim().length > 0 ? key : "__anonymous__";
  const now = Date.now();
  const existing = buckets.get(safeKey);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowMs;
    buckets.set(safeKey, { count: 1, resetAt });
    return {
      success: true,
      limit: opts.limit,
      remaining: opts.limit - 1,
      reset: resetAt,
      retryAfter: 0,
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, opts.limit - existing.count);
  const success = existing.count <= opts.limit;

  return {
    success,
    limit: opts.limit,
    remaining,
    reset: existing.resetAt,
    retryAfter: success ? 0 : Math.ceil((existing.resetAt - now) / 1000),
  };
}

/** Standard headers to expose limiter state to clients (RFC draft style). */
export function rateLimitHeaders(r: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "RateLimit-Limit": String(r.limit),
    "RateLimit-Remaining": String(r.remaining),
    "RateLimit-Reset": String(Math.ceil((r.reset - Date.now()) / 1000)),
  };
  if (!r.success) headers["Retry-After"] = String(r.retryAfter);
  return headers;
}

/**
 * Best-effort client identifier from proxy headers. Trust only the first hop;
 * X-Forwarded-For is client-controllable, so use it solely for rate limiting,
 * never for authorization.
 */
export function clientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/** Periodically drop expired buckets to bound memory growth. */
export function sweepRateLimit(): void {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
