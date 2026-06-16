import { NextResponse } from "next/server";

import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * Endpoint de liveness/readiness — pilier "observabilité".
 * Consommé par les sondes Kubernetes/load-balancers et le monitoring uptime.
 */
export function GET() {
  const payload = {
    status: "ok" as const,
    service: env.NEXT_PUBLIC_APP_NAME,
    env: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };

  logger.debug({ healthcheck: payload }, "health check served");

  return NextResponse.json(payload, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
