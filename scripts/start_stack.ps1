param(
    [switch]$Down
)

$ErrorActionPreference = "Stop"
$composeFile = Join-Path (Split-Path -Parent $PSScriptRoot) "docker/docker-compose.yml"

if ($Down) {
    docker compose -f $composeFile down
    exit $LASTEXITCODE
}

docker compose -f $composeFile up -d mock-api influxdb grafana
Write-Host "Stack started:"
Write-Host "  Mock API: http://localhost:8080/health"
Write-Host "  Grafana:  http://localhost:3000 (admin/admin)"
Write-Host "  InfluxDB: http://localhost:8086"
