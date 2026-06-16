import { describe, expect, it } from "vitest";

import { buildHealthStatus } from "./health";

describe("buildHealthStatus", () => {
  it("retourne un statut ok avec les métadonnées fournies", () => {
    const now = new Date("2026-01-01T00:00:00.000Z");
    const status = buildHealthStatus({
      service: "test-service",
      env: "test",
      now,
      uptimeSeconds: 42,
    });

    expect(status).toEqual({
      status: "ok",
      service: "test-service",
      env: "test",
      timestamp: "2026-01-01T00:00:00.000Z",
      uptime: 42,
    });
  });

  it("utilise des valeurs par défaut sûres", () => {
    const status = buildHealthStatus({ service: "svc", env: "production" });
    expect(status.status).toBe("ok");
    expect(status.uptime).toBe(0);
    expect(typeof status.timestamp).toBe("string");
  });
});
