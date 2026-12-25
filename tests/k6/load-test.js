import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// FinGuard Backend Load Test (Supabase REST & Auth API)
// Run: k6 run -e SUPABASE_URL=https://xxx.supabase.co -e SUPABASE_ANON_KEY=xxx -e TEST_JWT=xxx tests/k6/load-test.js

const errorRate = new Rate('errors');
const txFetchDuration = new Trend('tx_fetch_duration');

export const options = {
  stages: [
    { duration: '15s', target: 10 }, // Ramp up to 10 virtual users
    { duration: '30s', target: 25 }, // Sustain 25 concurrent users
    { duration: '15s', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<600'], // 95% of requests under 600ms
    errors: ['rate<0.05'],            // Error rate < 5%
  },
};

const BASE_URL = __ENV.SUPABASE_URL || 'https://your-project.supabase.co';
const ANON_KEY = __ENV.SUPABASE_ANON_KEY || 'your-anon-key';
const JWT = __ENV.TEST_JWT || ANON_KEY;

export default function () {
  const headers = {
    apikey: ANON_KEY,
    Authorization: `Bearer ${JWT}`,
    'Content-Type': 'application/json',
  };

  // 1. Fetch Transactions
  const txRes = http.get(`${BASE_URL}/rest/v1/transactions?select=*&order=transaction_date.desc&limit=25`, {
    headers,
  });
  txFetchDuration.add(txRes.timings.duration);
  const txOk = check(txRes, {
    'transactions status 200': (r) => r.status === 200,
    'transactions response < 600ms': (r) => r.timings.duration < 600,
  });
  errorRate.add(!txOk);

  sleep(0.5);

  // 2. Fetch Budgets & Savings Goals
  const budgetRes = http.get(`${BASE_URL}/rest/v1/budgets?select=*`, { headers });
  const goalsRes = http.get(`${BASE_URL}/rest/v1/savings_goals?select=*`, { headers });
  const alertsRes = http.get(`${BASE_URL}/rest/v1/fraud_alerts?select=*&status=eq.open`, { headers });

  const allOk = check([budgetRes, goalsRes, alertsRes], {
    'all secondary endpoints 200': () =>
      budgetRes.status === 200 && goalsRes.status === 200 && alertsRes.status === 200,
  });
  errorRate.add(!allOk);

  sleep(1);
}
