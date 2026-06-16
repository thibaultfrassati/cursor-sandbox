# Observabilité — guide pratique

Objectif : un incident détecté en < 5 min, diagnostiqué en < 30 min, sans paging-fatigue.

## Les 3 piliers

### 1. Logs structurés JSON

Format imposé :

```json
{
  "ts": "2026-01-15T10:23:45.123Z",
  "level": "info",
  "service": "api",
  "env": "prod",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "spanId": "00f067aa0ba902b7",
  "userId": "u_01HXYZ...",
  "msg": "order.created",
  "orderId": "o_01HXYZ...",
  "amountCents": 1999
}
```

Règles :
- Niveau : `debug`, `info`, `warn`, `error`. Pas de `print`/`console.log` brut.
- Jamais de PII (email, password, token, n° carte) en clair → masquer/hasher.
- Toujours propager `traceId` et `spanId` via OpenTelemetry context.

Libs recommandées : **pino** (Node) · **structlog** (Python) · **slog** (Go).

### 2. Métriques — RED + USE

**RED** (services) — par endpoint :
- `http_requests_total{route, method, status}` — Rate.
- `http_request_errors_total{route, status}` — Errors (status ≥ 500 ou code métier).
- `http_request_duration_seconds_bucket{route, le}` — Duration.

**USE** (infra) — par instance :
- Utilization (CPU %, mem %).
- Saturation (CPU run queue, mem swap, disk IO wait).
- Errors (réseau, disque).

**Métier** — exemples :
- `signups_total`, `payments_failed_total`, `cart_abandoned_total`.

Exporters : OpenTelemetry SDK → OTLP HTTP → Collector → Prometheus / Datadog / Grafana Cloud.

### 3. Traces distribuées

- OpenTelemetry SDK + instrumentation auto (HTTP, fetch, Prisma, pg, etc.).
- Propagation **W3C Trace Context** (`traceparent` header).
- Sampling :
  - Dev : `AlwaysOn`.
  - Prod : `ParentBased(TraceIdRatio=0.1)` (10 %).
- Span attributes : `http.route`, `http.status_code`, `db.statement` (sanitized), `user.id`.

## Alertes — règles d'or

1. **Actionnable ou rien.** Pas d'alerte sans runbook.
2. **SLO-based** plutôt que threshold brut.

Exemple SLO web : 99.5 % des requêtes < 500 ms sur 30 jours.

Règles multi-window burn rate (Google SRE) :
- Fast burn : 14.4× sur 1h ET 1h → page.
- Slow burn : 6× sur 6h ET 6h → ticket.

## Dashboards minimums

1. **Service overview** : RED + saturation + 5 dernières alertes.
2. **Business KPIs** : conversions, paiements, signups par heure.
3. **Auth & sécurité** : logins échoués, locks, signups suspects.

## Runbook — template

```markdown
# Runbook : <Nom de l'alerte>

## Symptôme
Ce que l'alerte signale, en 1 phrase.

## Impact utilisateur
Qui est affecté, comment.

## Dashboards à ouvrir
- [Service overview](https://grafana.example.com/d/...)
- [DB health](https://grafana.example.com/d/...)

## Hypothèses
1. ...
2. ...

## Actions
1. Vérifier X dashboard → si Y, alors action A.
2. ...

## Escalade
- L1 (on-call) → 15 min sans résolution → L2 (lead backend) → 30 min → CTO.

## Post-mortem
Toute alerte > 30 min impose un post-mortem (template `docs/postmortem-template.md`).
```

## Stack recommandée (par budget)

| Budget   | Stack                                                                  |
| -------- | ---------------------------------------------------------------------- |
| Gratuit  | Grafana Cloud free + Loki + Tempo + Prometheus + Better Stack alerting |
| Startup  | Datadog (logs + APM + RUM)                                             |
| Scale    | Self-hosted Grafana + Mimir/Loki/Tempo + Alertmanager + PagerDuty      |
