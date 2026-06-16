export type HealthStatus = {
  status: "ok";
  service: string;
  env: string;
  timestamp: string;
  uptime: number;
};

/**
 * Logique pure et testable de construction du statut de santé.
 * Séparer la logique du handler HTTP facilite les tests unitaires.
 */
export function buildHealthStatus(params: {
  service: string;
  env: string;
  now?: Date;
  uptimeSeconds?: number;
}): HealthStatus {
  return {
    status: "ok",
    service: params.service,
    env: params.env,
    timestamp: (params.now ?? new Date()).toISOString(),
    uptime: params.uptimeSeconds ?? 0,
  };
}
