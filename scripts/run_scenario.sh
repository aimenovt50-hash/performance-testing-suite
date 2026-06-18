#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCENARIO="${1:-smoke}"
BASE_URL="${BASE_URL:-http://localhost:8080}"

mkdir -p "$ROOT/reports"

docker run --rm \
  -e BASE_URL="$BASE_URL" \
  -e AUTH_EMAIL="perf.user@company.com" \
  -e AUTH_PASSWORD="PerfPass123!" \
  -v "$ROOT/k6:/scripts" \
  -v "$ROOT/reports:/scripts/reports" \
  --network host \
  grafana/k6:0.54.0 \
  run "/scripts/scenarios/${SCENARIO}.js"
