param(
    [ValidateSet("load", "stress", "spike", "smoke")]
    [string]$Scenario = "smoke",
    [string]$BaseUrl = "http://localhost:8080",
    [switch]$WithMetrics
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$reports = Join-Path $root "reports"
New-Item -ItemType Directory -Force -Path $reports | Out-Null

$env:BASE_URL = $BaseUrl
$env:AUTH_EMAIL = "perf.user@company.com"
$env:AUTH_PASSWORD = "PerfPass123!"

if ($WithMetrics) {
    $env:K6_OUT = "influxdb=http://localhost:8086/k6"
    $env:INFLUXDB_ORGANIZATION = "perf"
    $env:INFLUXDB_BUCKET = "k6"
    $env:INFLUXDB_TOKEN = "perf-token-change-me"
}

docker run --rm `
    -e BASE_URL `
    -e AUTH_EMAIL `
    -e AUTH_PASSWORD `
    -e K6_OUT `
    -e INFLUXDB_ORGANIZATION `
    -e INFLUXDB_BUCKET `
    -e INFLUXDB_TOKEN `
    -v "${root}/k6:/scripts" `
    -v "${reports}:/scripts/reports" `
    --network host `
    grafana/k6:0.54.0 `
    run "/scripts/scenarios/$Scenario.js"
