import { sleep } from 'k6';
import { getConfig, buildThresholds } from '../lib/config.js';
import { login, apiFlow, healthCheck } from '../lib/api.js';

const config = getConfig();

export const options = {
  scenarios: {
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 30 },
        { duration: '3m', target: 30 },
        { duration: '1m', target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: buildThresholds(config),
  tags: {
    scenario: 'load',
    test_type: 'api_load',
  },
};

export function setup() {
  healthCheck(config.baseUrl);
  return { token: login(config.baseUrl, config.auth.email, config.auth.password) };
}

export default function (data) {
  apiFlow(config.baseUrl, data.token);
  sleep(config.thinkTimeMs / 1000);
}

export function handleSummary(data) {
  return {
    'reports/load-summary.json': JSON.stringify(data, null, 2),
  };
}
