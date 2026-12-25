import { z } from 'zod';
import type { CurrencyCode } from '../constants/categories';
import type { ThemeMode } from '../constants/theme';

export type TransactionType = 'income' | 'expense';
export type RiskLevel = 'low' | 'medium' | 'high';
export type AlertStatus = 'open' | 'dismissed' | 'confirmed';
export type GoalStatus = 'active' | 'completed' | 'paused';
export type NotificationType = 'budget' | 'fraud' | 'goal' | 'summary';

export interface NotificationPrefs {
  budget_alerts: boolean;
  fraud_alerts: boolean;
  goal_updates: boolean;
  monthly_summary: boolean;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  currency: CurrencyCode;
  theme_preference: ThemeMode;
  notification_prefs: NotificationPrefs;
  privacy_hide_balances: boolean;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: string;
  merchant: string;
  description: string;
  transaction_date: string;
  is_flagged: boolean;
  created_at: string;
}

export interface BudgetCategory {
  id: string;
  budget_id: string;
  user_id: string;
  category: string;
  limit_amount: number;
}

export interface Budget {
  id: string;
  user_id: string;
  month: string; // YYYY-MM
  total_limit: number;
  categories: BudgetCategory[];
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  category: string;
  status: GoalStatus;
}

export interface FraudAlert {
  id: string;
  user_id: string;
  transaction_id: string;
  risk_level: RiskLevel;
  rule_triggered: string;
  reason: string;
  recommended_action: string;
  status: AlertStatus;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  reference_id: string | null;
  created_at: string;
}

export interface AIInsight {
  id: string;
  title: string;
  message: string;
  tone: 'positive' | 'warning' | 'info';
  metric?: string;
}

// --- Zod Validation Schemas ---
export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z
    .string()
    .trim()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Amount must be greater than 0')
    .refine((val) => Number(val) <= 10000000, 'Amount cannot exceed 10,000,000'),
  category: z.string().trim().min(1, 'Select a category'),
  merchant: z.string().trim().min(2, 'Enter merchant or source name'),
  description: z.string().trim().max(200, 'Notes must be under 200 characters').optional(),
  transaction_date: z.string().min(1, 'Date is required'),
});

export const goalSchema = z.object({
  title: z.string().trim().min(2, 'Goal title must be at least 2 characters'),
  target_amount: z
    .string()
    .trim()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, 'Target must be greater than 0'),
  target_date: z.string().optional(),
  category: z.string().trim().min(1, 'Category is required'),
});
