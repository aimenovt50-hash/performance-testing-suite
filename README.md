# Performance Testing Suite

Internal **Performance Testing Platform** built on **k6**, **Grafana**, and **Docker**.

Covers API load, stress, and spike scenarios with live metrics in Grafana and JSON summaries for CI gates.

## Stack

| Component | Role |
|-----------|------|
| **k6** | Load generator and scenario runner |
| **InfluxDB** | Time-series metrics backend |
| **Grafana** | Live dashboards (requests, latency, VUs, errors) |
| **Docker Compose** | Reproducible local/staging-like environment |
| **Mock API** | Deterministic target for local performance runs |

## Scenarios

| Scenario | File | Purpose |
|----------|------|---------|
| **API Load** | `k6/scenarios/load.js` | Sustained traffic at target VUs |
| **Stress** | `k6/scenarios/stress.js` | Gradual ramp until degradation |
| **Spike** | `k6/scenarios/spike.js` | Sudden burst from low to high load |
| **Smoke** | `k6/scenarios/smoke.js` | Short CI-friendly gate |

Each scenario exercises:

1. `GET /health`
2. `POST /auth/login`
3. `GET /users/me`
4. `GET /orders`
5. `POST /orders`

## Structure

```
performance-testing-suite/
├── docker/
│   ├── docker-compose.yml      # mock-api + influxdb + grafana + k6 profile
│   ├── mock-api/               # FastAPI target service
│   └── grafana/                # datasource + dashboard provisioning
├── k6/
│   ├── lib/                    # config + API helpers
│   └── scenarios/              # load / stress / spike / smoke
├── config/                     # thresholds and stage defaults
├── scripts/                    # PowerShell + bash runners
└── reports/                    # JSON summaries from k6
```

## Quick start

```powershell
cd d:\QA\performance-testing-suite
copy .env.example .env
.\scripts\start_stack.ps1
```

Open Grafana: http://localhost:3000 (admin/admin)

Run smoke test locally:

```powershell
.\scripts\run_scenario.ps1 -Scenario smoke -BaseUrl http://localhost:8080
```

Run full scenarios:

```powershell
.\scripts\run_scenario.ps1 -Scenario load -BaseUrl http://localhost:8080 -WithMetrics
.\scripts\run_scenario.ps1 -Scenario stress -BaseUrl http://localhost:8080 -WithMetrics
.\scripts\run_scenario.ps1 -Scenario spike -BaseUrl http://localhost:8080 -WithMetrics
```

Run inside compose network (writes metrics to InfluxDB automatically):

```powershell
.\scripts\run_in_docker.ps1 -Scenario load
```

## Thresholds

Default gates (`config/settings.yaml`):

- failed requests: `< 1%`
- p95 latency: `< 800ms`

Stress/spike scenarios use relaxed thresholds to observe degradation instead of failing early.

Override via env:

```env
THRESHOLD_FAILED_RATE=0.01
THRESHOLD_P95_MS=800
THINK_TIME_MS=500
```

## Staging

Point to real staging API:

```powershell
$env:BASE_URL = "https://staging-api.company.com"
.\scripts\run_scenario.ps1 -Scenario load
```

Update `config/environments/staging.yaml` for team defaults.

## CI/CD

`.github/workflows/ci.yml`:

1. Starts Docker stack
2. Runs k6 smoke scenario
3. Uploads JSON summary artifact

## Intended use (internal QA)

- Pre-release capacity checks
- Regression of API latency under load
- Spike readiness before campaigns/events
- Shared Grafana view for QA + DevOps triage

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
