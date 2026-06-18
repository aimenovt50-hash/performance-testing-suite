param(
    [ValidateSet("load", "stress", "spike", "smoke")]
    [string]$Scenario = "load"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$composeFile = Join-Path $root "docker/docker-compose.yml"

docker compose -f $composeFile --profile k6 run --rm k6 run "/scripts/scenarios/$Scenario.js"
