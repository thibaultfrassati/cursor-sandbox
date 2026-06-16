/**
 * Logger avec masquage automatique des données sensibles.
 * OWASP A09 — pas de PII/credentials en clair dans les logs.
 */

const SENSITIVE_KEYS = [
  "password",
  "pass",
  "secret",
  "token",
  "authorization",
  "cookie",
  "set-cookie",
  "client_secret",
  "access_token",
  "refresh_token",
  "id_token",
  "api_key",
  "apikey",
  "ssn",
  "creditcard",
];

const EMAIL_RE = /([a-z0-9._%+-])[a-z0-9._%+-]*(@[a-z0-9.-]+\.[a-z]{2,})/gi;

function redactValue(value: unknown): unknown {
  if (typeof value === "string") {
    // Masque partiellement les emails (garde 1er char + domaine).
    return value.replace(EMAIL_RE, "$1***$2");
  }
  return value;
}

export function redact(input: unknown): unknown {
  if (Array.isArray(input)) return input.map(redact);
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEYS.includes(k.toLowerCase())
        ? "[REDACTED]"
        : redact(v);
    }
    return out;
  }
  return redactValue(input);
}

type Level = "info" | "warn" | "error";

function log(level: Level, message: string, meta?: unknown): void {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta !== undefined ? { meta: redact(meta) } : {}),
  };
  // Sortie JSON structurée (ingestion SIEM/observabilité).
  console[level === "info" ? "log" : level](JSON.stringify(entry));
}

export const logger = {
  info: (m: string, meta?: unknown) => log("info", m, meta),
  warn: (m: string, meta?: unknown) => log("warn", m, meta),
  error: (m: string, meta?: unknown) => log("error", m, meta),
};
