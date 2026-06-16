// security/logger.ts — Structured logger with PII/credential redaction.
// Never log: passwords, tokens, cookies, full JWTs, full emails, phone numbers, card data.

const SENSITIVE_KEYS = new Set([
  "password", "pwd", "pass", "secret", "token", "access_token", "refresh_token",
  "id_token", "authorization", "cookie", "set-cookie", "api_key", "apikey",
  "client_secret", "private_key", "ssn", "card", "cvv", "pan",
]);

const EMAIL_RE = /([a-z0-9._%+-])[a-z0-9._%+-]*(@[a-z0-9.-]+\.[a-z]{2,})/gi;
const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const BEARER_RE = /Bearer\s+[A-Za-z0-9._\-]+/gi;

function maskString(s: string): string {
  return s
    .replace(JWT_RE, "[REDACTED_JWT]")
    .replace(BEARER_RE, "Bearer [REDACTED]")
    .replace(EMAIL_RE, (_m, a, d) => `${a}***${d}`);
}

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[TRUNCATED]";
  if (value == null) return value;
  if (typeof value === "string") return maskString(value);
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    out[k] = SENSITIVE_KEYS.has(k.toLowerCase()) ? "[REDACTED]" : redact(v, depth + 1);
  }
  return out;
}

type Level = "debug" | "info" | "warn" | "error";

function emit(level: Level, msg: string, meta?: Record<string, unknown>) {
  const entry = { ts: new Date().toISOString(), level, msg, ...(meta ? { meta: redact(meta) } : {}) };
  const line = JSON.stringify(entry);
  // eslint-disable-next-line no-console
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}

export const log = {
  debug: (m: string, x?: Record<string, unknown>) => emit("debug", m, x),
  info: (m: string, x?: Record<string, unknown>) => emit("info", m, x),
  warn: (m: string, x?: Record<string, unknown>) => emit("warn", m, x),
  error: (m: string, x?: Record<string, unknown>) => emit("error", m, x),
};
