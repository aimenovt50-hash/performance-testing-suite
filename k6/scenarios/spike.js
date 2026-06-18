import { sleep } from 'k6';
import { getConfig, buildThresholds } from '../lib/config.js';
import { login, apiFlow, healthCheck } from '../lib/api.js';

const config = getConfig();

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 10 },
        { duration: '30s', target: 200 },
        { duration: '1m', target: 10 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    ...buildThresholds(config),
    http_req_failed: [`rate<${Math.max(config.thresholds.failedRate, 0.08)}`],
    http_req_duration: [`p(95)<${config.thresholds.p95Ms * 3}`],
  },
  tags: {
    scenario: 'spike',
    test_type: 'api_spike',
  },
};

export function setup() {
  healthCheck(config.baseUrl);
  return { token: login(config.baseUrl, config.auth.email, config.auth.password) };
}

export default function (data) {
  apiFlow(config.baseUrl, data.token);
  sleep(config.thinkTimeMs / 3000);
}

export function handleSummary(data) {
  return {
    'reports/spike-summary.json': JSON.stringify(data, null, 2),
  };
}
