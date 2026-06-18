import { sleep } from 'k6';
import { getConfig, buildThresholds } from '../lib/config.js';
import { login, apiFlow, healthCheck } from '../lib/api.js';

const config = getConfig();

export const options = {
  scenarios: {
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 50 },
        { duration: '3m', target: 100 },
        { duration: '3m', target: 150 },
        { duration: '2m', target: 0 },
      ],
      gracefulRampDown: '1m',
    },
  },
  thresholds: {
    ...buildThresholds(config),
    http_req_failed: [`rate<${Math.max(config.thresholds.failedRate, 0.05)}`],
    http_req_duration: [`p(95)<${config.thresholds.p95Ms * 2}`],
  },
  tags: {
    scenario: 'stress',
    test_type: 'api_stress',
  },
};

export function setup() {
  healthCheck(config.baseUrl);
  return { token: login(config.baseUrl, config.auth.email, config.auth.password) };
}

export default function (data) {
  apiFlow(config.baseUrl, data.token);
  sleep(config.thinkTimeMs / 2000);
}

export function handleSummary(data) {
  return {
    'reports/stress-summary.json': JSON.stringify(data, null, 2),
  };
}
