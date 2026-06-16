import pino, { type Logger } from 'pino';
import { env } from './env';

/**
 * Logger applicatif structuré (JSON) basé sur Pino.
 * - Niveau via LOG_LEVEL.
 * - Pretty-print uniquement en développement.
 * - Aucun PII brut : penser à hasher emails/userIds avant log.
 */
const isDev = env.NODE_ENV === 'development';

export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  base: {
    service: env.OTEL_SERVICE_NAME,
    env: env.NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      'password',
      'token',
      'authorization',
      'cookie',
      '*.password',
      '*.token',
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[REDACTED]',
  },
  ...(isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss.l',
            ignore: 'pid,hostname,service,env',
          },
        },
      }
    : {}),
});

/**
 * Crée un logger enfant lié à un requestId — à utiliser dans les route handlers.
 */
export function withRequestId(requestId: string): Logger {
  return logger.child({ requestId });
}
