import type {
  AppNotification,
  Budget,
  FraudAlert,
  Profile,
  SavingsGoal,
  Transaction,
} from '../types/models';
import { getCurrentMonthKey } from '../utils/formatters';

export const DEMO_USER_ID = 'demo-user-0001';

export const DEMO_PROFILE: Profile = {
  id: DEMO_USER_ID,
  full_name: 'Ahsan Tariq',
  email: 'demo@finguard.app',
  currency: 'USD',
  theme_preference: 'dark',
  notification_prefs: {
    budget_alerts: true,
    fraud_alerts: true,
    goal_updates: true,
    monthly_summary: true,
  },
  privacy_hide_balances: false,
};

function daysAgoIso(days: number, hour = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export function createDemoTransactions(userId = DEMO_USER_ID): Transaction[] {
  return [
    {
      id: 'tx-101',
      user_id: userId,
      type: 'income',
      amount: 5200,
      category: 'Salary',
      merchant: 'TechCorp Payroll',
      description: 'Monthly salary deposit',
      transaction_date: daysAgoIso(12, 9),
      is_flagged: false,
      created_at: daysAgoIso(12, 9),
    },
    {
      id: 'tx-102',
      user_id: userId,
      type: 'income',
      amount: 650,
      category: 'Freelance',
      merchant: 'CloudScale Studio',
      description: 'Mobile UI audit milestone',
      transaction_date: daysAgoIso(7, 16),
      is_flagged: false,
      created_at: daysAgoIso(7, 16),
    },
    {
      id: 'tx-103',
      user_id: userId,
      type: 'expense',
      amount: 142.5,
      category: 'Food & Dining',
      merchant: 'Whole Foods Market',
      description: 'Weekly groceries',
      transaction_date: daysAgoIso(6, 18),
      is_flagged: false,
      created_at: daysAgoIso(6, 18),
    },
    {
      id: 'tx-104',
      user_id: userId,
      type: 'expense',
      amount: 85,
      category: 'Utilities',
      merchant: 'City Power & Light',
      description: 'Monthly electricity bill',
      transaction_date: daysAgoIso(5, 11),
      is_flagged: false,
      created_at: daysAgoIso(5, 11),
    },
    {
      id: 'tx-105',
      user_id: userId,
      type: 'expense',
      amount: 420,
      category: 'Shopping',
      merchant: 'Nordstrom Rack',
      description: 'Winter apparel',
      transaction_date: daysAgoIso(4, 15),
      is_flagged: false,
      created_at: daysAgoIso(4, 15),
    },
    {
      id: 'tx-106',
      user_id: userId,
      type: 'expense',
      amount: 54.25,
      category: 'Transport',
      merchant: 'Uber Rides',
      description: 'Airport & client commute',
      transaction_date: daysAgoIso(3, 19),
      is_flagged: false,
      created_at: daysAgoIso(3, 19),
    },
    {
      id: 'tx-107',
      user_id: userId,
      type: 'expense',
      amount: 1890,
      category: 'Electronics',
      merchant: 'LuxElectro Online',
      description: 'High-value online order',
      transaction_date: daysAgoIso(1, 2),
      is_flagged: true,
      created_at: daysAgoIso(1, 2),
    },
    {
      id: 'tx-108',
      user_id: userId,
      type: 'expense',
      amount: 210,
      category: 'Food & Dining',
      merchant: 'Bistro Verde',
      description: 'Team dinner',
      transaction_date: daysAgoIso(0, 20),
      is_flagged: false,
      created_at: daysAgoIso(0, 20),
    },
    // Previous month baseline for MoM insights
    {
      id: 'tx-090',
      user_id: userId,
      type: 'income',
      amount: 5200,
      category: 'Salary',
      merchant: 'TechCorp Payroll',
      description: 'Previous month salary',
      transaction_date: daysAgoIso(38, 9),
      is_flagged: false,
      created_at: daysAgoIso(38, 9),
    },
    {
      id: 'tx-091',
      user_id: userId,
      type: 'expense',
      amount: 240,
      category: 'Food & Dining',
      merchant: 'Trader Joes',
      description: 'Last month groceries',
      transaction_date: daysAgoIso(36, 17),
      is_flagged: false,
      created_at: daysAgoIso(36, 17),
    },
  ];
}

export function createDemoBudget(userId = DEMO_USER_ID): Budget {
  const budgetId = 'budget-curr-01';
  return {
    id: budgetId,
    user_id: userId,
    month: getCurrentMonthKey(),
    total_limit: 3200,
    categories: [
      { id: 'bc-1', budget_id: budgetId, user_id: userId, category: 'Food & Dining', limit_amount: 500 },
      { id: 'bc-2', budget_id: budgetId, user_id: userId, category: 'Shopping', limit_amount: 500 },
      { id: 'bc-3', budget_id: budgetId, user_id: userId, category: 'Transport', limit_amount: 300 },
      { id: 'bc-4', budget_id: budgetId, user_id: userId, category: 'Utilities', limit_amount: 350 },
      { id: 'bc-5', budget_id: budgetId, user_id: userId, category: 'Electronics', limit_amount: 600 },
    ],
  };
}

export function createDemoGoals(userId = DEMO_USER_ID): SavingsGoal[] {
  return [
    {
      id: 'goal-1',
      user_id: userId,
      title: 'Emergency Fund',
      target_amount: 10000,
      current_amount: 6450,
      target_date: '2027-06-30',
      category: 'Safety Net',
      status: 'active',
    },
    {
      id: 'goal-2',
      user_id: userId,
      title: 'MacBook Pro Upgrade',
      target_amount: 2400,
      current_amount: 1450,
      target_date: '2027-03-15',
      category: 'Tech',
      status: 'active',
    },
  ];
}

export function createDemoFraudAlerts(userId = DEMO_USER_ID): FraudAlert[] {
  return [
    {
      id: 'alert-101',
      user_id: userId,
      transaction_id: 'tx-107',
      risk_level: 'high',
      rule_triggered: 'LARGE_AMOUNT_SPIKE',
      reason: 'Transaction of $1,890.00 at LuxElectro Online is 6.2x higher than your average expense and occurred at 02:15 AM.',
      recommended_action: 'Verify if you authorized LuxElectro Online. If unrecognized, mark as suspicious and freeze your card.',
      status: 'open',
      created_at: daysAgoIso(1, 2),
    },
  ];
}

export function createDemoNotifications(userId = DEMO_USER_ID): AppNotification[] {
  return [
    {
      id: 'notif-1',
      user_id: userId,
      type: 'fraud',
      title: 'High-Risk Anomaly Detected',
      message: 'LuxElectro Online ($1,890.00) was flagged for unusual amount and off-hours activity.',
      is_read: false,
      reference_id: 'alert-101',
      created_at: daysAgoIso(1, 2),
    },
    {
      id: 'notif-2',
      user_id: userId,
      type: 'budget',
      title: 'Shopping Budget at 84%',
      message: 'You have spent $420.00 of your $500.00 Shopping limit this month.',
      is_read: false,
      reference_id: 'budget-curr-01',
      created_at: daysAgoIso(4, 15),
    },
    {
      id: 'notif-3',
      user_id: userId,
      type: 'goal',
      title: 'Emergency Fund Milestone',
      message: 'You reached 64% of your $10,000 Emergency Fund target!',
      is_read: true,
      reference_id: 'goal-1',
      created_at: daysAgoIso(7, 10),
    },
  ];
}
