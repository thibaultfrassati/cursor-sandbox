/**
 * Minimal structured logger that redacts sensitive data before output.
 *
 * Rule: logs must never contain credentials or PII in clear. Any key that
 * looks sensitive is masked, and common PII patterns (emails, bearer tokens,
 * JWTs) are scrubbed from string values defensively.
 */

const SENSITIVE_KEY = /(pass(word)?|secret|token|authorization|cookie|api[-_]?key|client[-_]?secret|ssn|credit|card|cvv|otp)/i;

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const BEARER_RE = /Bearer\s+[A-Za-z0-9._-]+/gi;
const JWT_RE = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;

const REDACTED = "[REDACTED]";

function maskString(value: string): string {
  return value
    .replace(BEARER_RE, "Bearer [REDACTED]")
    .replace(JWT_RE, REDACTED)
    .replace(EMAIL_RE, (m) => {
      const [user, domain] = m.split("@");
      const head = user?.slice(0, 1) ?? "";
      return `${head}***@${domain ?? ""}`;
    });
}

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 6) return "[Truncated]";
  if (typeof value === "string") return maskString(value);
  if (Array.isArray(value)) return value.map((v) => sanitize(v, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SENSITIVE_KEY.test(k) ? REDACTED : sanitize(v, depth + 1);
    }
    return out;
  }
  return value;
}

type Level = "debug" | "info" | "warn" | "error";

function emit(level: Level, message: string, context?: Record<string, unknown>) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message: maskString(message),
    ...(context ? { context: sanitize(context) } : {}),
  };
  console[level === "debug" ? "log" : level](JSON.stringify(entry));
}

export const logger = {
  debug: (m: string, c?: Record<string, unknown>) => emit("debug", m, c),
  info: (m: string, c?: Record<string, unknown>) => emit("info", m, c),
  warn: (m: string, c?: Record<string, unknown>) => emit("warn", m, c),
  error: (m: string, c?: Record<string, unknown>) => emit("error", m, c),
};
