export function getConfig() {
  const baseUrl = __ENV.BASE_URL || 'http://localhost:8080';
  const thinkTimeMs = Number(__ENV.THINK_TIME_MS || 500);

  return {
    baseUrl: baseUrl.replace(/\/$/, ''),
    auth: {
      email: __ENV.AUTH_EMAIL || 'perf.user@company.com',
      password: __ENV.AUTH_PASSWORD || 'PerfPass123!',
    },
    thinkTimeMs,
    thresholds: {
      failedRate: Number(__ENV.THRESHOLD_FAILED_RATE || 0.01),
      p95Ms: Number(__ENV.THRESHOLD_P95_MS || 800),
    },
  };
}

export function buildThresholds(config) {
  return {
    http_req_failed: [`rate<${config.thresholds.failedRate}`],
    http_req_duration: [`p(95)<${config.thresholds.p95Ms}`],
  };
}

export function parseStages(prefix) {
  const raw = __ENV[`${prefix}_STAGES`];
  if (!raw) {
    return null;
  }
  return JSON.parse(raw);
}
