import http from 'k6/http';
import { check, sleep } from 'k6';

// FinGuard Backend Stress Test (Gradual ramp to identify breaking point & recovery)
// Run: k6 run -e SUPABASE_URL=https://xxx.supabase.co -e SUPABASE_ANON_KEY=xxx -e TEST_JWT=xxx tests/k6/stress-test.js

export const options = {
  stages: [
    { duration: '20s', target: 20 },
    { duration: '20s', target: 50 },
    { duration: '20s', target: 100 },
    { duration: '20s', target: 150 },
    { duration: '20s', target: 0 }, // Recovery phase
  ],
  thresholds: {
    http_req_failed: ['rate<0.15'],
  },
};

const BASE_URL = __ENV.SUPABASE_URL || 'https://your-project.supabase.co';
const ANON_KEY = __ENV.SUPABASE_ANON_KEY || 'your-anon-key';
const JWT = __ENV.TEST_JWT || ANON_KEY;

export default function () {
  const headers = {
    apikey: ANON_KEY,
    Authorization: `Bearer ${JWT}`,
  };

  const res = http.get(`${BASE_URL}/rest/v1/transactions?select=id,amount,category,type&limit=50`, {
    headers,
  });

  check(res, {
    'status is 200 or 429': (r) => r.status === 200 || r.status === 429,
  });

  sleep(0.3);
}
