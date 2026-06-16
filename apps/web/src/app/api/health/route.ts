import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * Liveness probe. Doit rester ultra-rapide, sans dépendances réseau.
 * Pour la readiness (DB up, etc.), créer un endpoint /api/ready à l'étape 4.
 */
export function GET(): NextResponse {
  const startedAt = Date.now();
  const body = {
    status: 'ok' as const,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? '0.0.0',
  };
  logger.debug({ durationMs: Date.now() - startedAt }, 'health.check');
  return NextResponse.json(body, { status: 200 });
}
