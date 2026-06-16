import pino, { type Logger } from "pino";

import { env } from "./env";

/**
 * Logger structuré (JSON) — pilier "observabilité".
 * En production: sortie JSON ingérable par Datadog/Loki/CloudWatch.
 * En développement: pino-pretty pour une lecture humaine.
 *
 * Bonne pratique sécurité: ne jamais logger de secrets ni de données
 * personnelles. Le champ `redact` masque les chemins sensibles.
 */
export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "token",
      "*.password",
      "*.token",
    ],
    censor: "[redacted]",
  },
  base: {
    service: env.NEXT_PUBLIC_APP_NAME,
    env: env.NODE_ENV,
  },
  transport:
    env.NODE_ENV === "development"
      ? { target: "pino-pretty", options: { colorize: true } }
      : undefined,
});

export function withRequestId(requestId: string): Logger {
  return logger.child({ requestId });
}
