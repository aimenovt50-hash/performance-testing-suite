# Architecture

## Platform overview

```
k6 scenarios
    ↓ HTTP
mock API / staging API
    ↓ metrics
InfluxDB
    ↓
Grafana dashboards
```

## Scenario design

### Load test

- Ramp to steady VUs
- Validate SLA under expected traffic
- Primary gate for release readiness

### Stress test

- Incrementally increase VUs (50 → 100 → 150)
- Observe rising latency and error rate
- Relaxed thresholds to capture breaking point

### Spike test

- Baseline traffic → sudden burst (10 → 200 VUs)
- Validates autoscaling, queueing, and recovery behavior

## Shared k6 library

| Module | Responsibility |
|--------|----------------|
| `k6/lib/config.js` | Env-based config and thresholds |
| `k6/lib/api.js` | Auth + API business flow |

## Docker services

| Service | Port | Notes |
|---------|------|-------|
| `mock-api` | 8080 | FastAPI in-memory target |
| `influxdb` | 8086 | k6 metrics storage |
| `grafana` | 3000 | Provisioned dashboard |
| `k6` | n/a | On-demand via compose profile |

## Metrics flow

k6 writes to InfluxDB using:

```env
K6_OUT=influxdb=http://influxdb:8086/k6
INFLUXDB_ORGANIZATION=perf
INFLUXDB_BUCKET=k6
INFLUXDB_TOKEN=perf-token-change-me
```

Grafana reads the same bucket through provisioned datasource.

## Artifact policy

- **Live metrics**: Grafana (during run)
- **Run summary**: `reports/*-summary.json` (for CI and historical comparison)
- **Threshold source**: `config/settings.yaml` + env overrides

## Operational guidance

1. Start stack (`scripts/start_stack.ps1`)
2. Run smoke before full load/stress/spike
3. Compare Grafana panels + JSON summary
4. Tune stages in `config/settings.yaml` per environment capacity
