// security/rate-limit.ts — Distributed rate limiting (Upstash Redis) with in-memory fallback.
// Use for:
//   - Auth endpoints (anti-bruteforce): 5 req / 60s per IP
//   - Public APIs: 60 req / 60s per IP
//   - Expensive endpoints (search/AI): 10 req / 60s per user

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  retryAfter: number;
}

export interface RateLimitOptions {
  max: number;
  windowSec: number;
}

// ---- In-memory fallback (per-instance, dev only) ----
const memBuckets = new Map<string, { count: number; resetAt: number }>();

function memLimit(key: string, opts: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const windowMs = opts.windowSec * 1000;
  const bucket = memBuckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    memBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: opts.max - 1, retryAfter: 0 };
  }
  bucket.count += 1;
  if (bucket.count > opts.max) {
    return { success: false, remaining: 0, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { success: true, remaining: opts.max - bucket.count, retryAfter: 0 };
}

// ---- Upstash REST (Edge-compatible) ----
async function upstashLimit(key: string, opts: RateLimitOptions): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const incrRes = await fetch(`${url}/incr/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const { result: count } = (await incrRes.json()) as { result: number };
  if (count === 1) {
    await fetch(`${url}/expire/${encodeURIComponent(key)}/${opts.windowSec}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
  }
  if (count > opts.max) {
    const ttlRes = await fetch(`${url}/ttl/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const { result: ttl } = (await ttlRes.json()) as { result: number };
    return { success: false, remaining: 0, retryAfter: Math.max(ttl, 1) };
  }
  return { success: true, remaining: Math.max(opts.max - count, 0), retryAfter: 0 };
}

export async function rateLimit(key: string, opts: RateLimitOptions): Promise<RateLimitResult> {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      return await upstashLimit(key, opts);
    } catch (err) {
      console.warn("ratelimit.fallback", { err: (err as Error).message });
    }
  }
  return memLimit(key, opts);
}
