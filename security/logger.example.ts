/**
 * src/lib/logger.ts — Logger structuré avec redaction PII/secrets.
 *
 * Règle d'or : aucun email, mot de passe, token, n° de carte ne doit
 * apparaître en clair dans les logs.
 */
import pino from "pino";

const PII_KEYS = [
  "password", "pwd", "passwd",
  "token", "access_token", "refresh_token", "id_token",
  "authorization", "cookie", "set-cookie",
  "api_key", "apikey", "secret", "client_secret",
  "email", "phone", "ssn", "iban", "card", "cvv",
];

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: PII_KEYS.flatMap((k) => [
      k,
      `*.${k}`,
      `*.*.${k}`,
      `headers.${k}`,
      `req.headers.${k}`,
    ]),
    censor: "[REDACTED]",
  },
  formatters: {
    level: (label) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});
