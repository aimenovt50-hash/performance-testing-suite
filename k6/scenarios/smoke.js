import { sleep } from 'k6';
import { getConfig, buildThresholds } from '../lib/config.js';
import { login, apiFlow, healthCheck } from '../lib/api.js';

const config = getConfig();

export const options = {
  scenarios: {
    smoke: {
      executor: 'constant-vus',
      vus: Number(__ENV.SMOKE_VUS || 5),
      duration: __ENV.SMOKE_DURATION || '30s',
    },
  },
  thresholds: buildThresholds(config),
  tags: {
    scenario: 'smoke',
    test_type: 'api_smoke',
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
    'reports/smoke-summary.json': JSON.stringify(data, null, 2),
  };
}
