// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import test from 'node:test';
import { evaluateTransactionForAnomalies } from '../../finguard-app/src/services/fraudEngine';
import {
  computeFinancialSummary,
  generateLocalInsights,
} from '../../finguard-app/src/services/insightsEngine';
import { loginSchema, registerSchema, transactionSchema } from '../../finguard-app/src/types/models';
import type { Transaction } from '../../finguard-app/src/types/models';

const baseHistory: Transaction[] = [
  {
    id: 'h1',
    user_id: 'u1',
    type: 'expense',
    amount: 50,
    category: 'Food & Dining',
    merchant: 'Cafe A',
    description: '',
    transaction_date: new Date(Date.now() - 86400000 * 3).toISOString(),
    is_flagged: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'h2',
    user_id: 'u1',
    type: 'expense',
    amount: 75,
    category: 'Food & Dining',
    merchant: 'Market B',
    description: '',
    transaction_date: new Date(Date.now() - 86400000 * 2).toISOString(),
    is_flagged: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'h3',
    user_id: 'u1',
    type: 'expense',
    amount: 60,
    category: 'Transport',
    merchant: 'Uber',
    description: '',
    transaction_date: new Date(Date.now() - 86400000).toISOString(),
    is_flagged: false,
    created_at: new Date().toISOString(),
  },
];

test('TC-FRAUD-001: Flags unusually large transaction (>3x average)', () => {
  const candidate: Transaction = {
    id: 'c1',
    user_id: 'u1',
    type: 'expense',
    amount: 950,
    category: 'Electronics',
    merchant: 'LuxElectro',
    description: '',
    transaction_date: new Date().toISOString(),
    is_flagged: false,
    created_at: new Date().toISOString(),
  };
  const res = evaluateTransactionForAnomalies(candidate, baseHistory);
  assert.equal(res.isFlagged, true);
  assert.ok(res.alerts.some((a) => a.rule_triggered === 'LARGE_AMOUNT_SPIKE'));
});

test('TC-FRAUD-002: Flags duplicate transaction within 15 minutes', () => {
  const now = new Date();
  const recent: Transaction = {
    id: 'h-dup',
    user_id: 'u1',
    type: 'expense',
    amount: 45,
    category: 'Food & Dining',
    merchant: 'Starbucks',
    description: '',
    transaction_date: new Date(now.getTime() - 5 * 60000).toISOString(),
    is_flagged: false,
    created_at: now.toISOString(),
  };
  const candidate: Transaction = {
    ...recent,
    id: 'c-dup',
    transaction_date: now.toISOString(),
  };
  const res = evaluateTransactionForAnomalies(candidate, [...baseHistory, recent]);
  assert.equal(res.isFlagged, true);
  assert.ok(res.alerts.some((a) => a.rule_triggered === 'DUPLICATE_TRANSACTION'));
});

test('TC-FRAUD-008: Routine normal expense does not trigger false positive', () => {
  const noon = new Date();
  noon.setHours(13, 0, 0, 0);
  const candidate: Transaction = {
    id: 'c-norm',
    user_id: 'u1',
    type: 'expense',
    amount: 32,
    category: 'Food & Dining',
    merchant: 'Local Bakery',
    description: '',
    transaction_date: noon.toISOString(),
    is_flagged: false,
    created_at: noon.toISOString(),
  };
  const res = evaluateTransactionForAnomalies(candidate, baseHistory);
  assert.equal(res.isFlagged, false);
  assert.equal(res.alerts.length, 0);
});

test('TC-DASH-003 & TC-INS-001: Financial summary & local insights calculate accurately', () => {
  const nowIso = new Date().toISOString();
  const txs: Transaction[] = [
    {
      id: 'i1',
      user_id: 'u1',
      type: 'income',
      amount: 5000,
      category: 'Salary',
      merchant: 'Corp',
      description: '',
      transaction_date: nowIso,
      is_flagged: false,
      created_at: nowIso,
    },
    {
      id: 'e1',
      user_id: 'u1',
      type: 'expense',
      amount: 1500,
      category: 'Food & Dining',
      merchant: 'Grocer',
      description: '',
      transaction_date: nowIso,
      is_flagged: false,
      created_at: nowIso,
    },
  ];
  const summary = computeFinancialSummary(txs, null, []);
  assert.equal(summary.totalBalance, 3500);
  assert.ok(summary.healthScore >= 80 && summary.healthScore <= 100);

  const insights = generateLocalInsights(txs, null, []);
  assert.ok(insights.length >= 1);
});

test('TC-AUTH-003 & TC-TRANS-003: Zod validation rejects mismatched passwords & zero amount', () => {
  const regFail = registerSchema.safeParse({
    fullName: 'Ali Khan',
    email: 'ali@finguard.dev',
    password: 'Password1',
    confirmPassword: 'Password2',
  });
  assert.equal(regFail.success, false);

  const loginOk = loginSchema.safeParse({
    email: 'demo@finguard.app',
    password: 'Password1',
  });
  assert.equal(loginOk.success, true);

  const txZero = transactionSchema.safeParse({
    type: 'expense',
    amount: '0',
    category: 'Food & Dining',
    merchant: 'Cafe',
    transaction_date: new Date().toISOString(),
  });
  assert.equal(txZero.success, false);
});
