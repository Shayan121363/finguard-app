export const EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', color: '#10B981' },
  { name: 'Shopping', color: '#38BDF8' },
  { name: 'Transport', color: '#F59E0B' },
  { name: 'Utilities', color: '#818CF8' },
  { name: 'Entertainment', color: '#F472B6' },
  { name: 'Health', color: '#34D399' },
  { name: 'Electronics', color: '#FB7185' },
  { name: 'Travel', color: '#A78BFA' },
  { name: 'Other', color: '#94A3B8' },
] as const;

export const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#10B981' },
  { name: 'Freelance', color: '#38BDF8' },
  { name: 'Investments', color: '#818CF8' },
  { name: 'Gift', color: '#F472B6' },
  { name: 'Other', color: '#94A3B8' },
] as const;

export const CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { code: 'PKR', symbol: 'Rs', label: 'Pakistani Rupee (Rs)' },
  { code: 'CAD', symbol: 'C$', label: 'Canadian Dollar (C$)' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (A$)' },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

export const FRAUD_THRESHOLDS = {
  LARGE_AMOUNT_MULTIPLIER: 3.0,
  MIN_LARGE_AMOUNT_ABSOLUTE: 500,
  DUPLICATE_WINDOW_MINUTES: 15,
  FREQUENCY_WINDOW_MINUTES: 60,
  FREQUENCY_MAX_COUNT: 4,
  UNEXPECTED_CATEGORY_MIN_AMOUNT: 300,
  OFF_HOURS_START: 1, // 1 AM
  OFF_HOURS_END: 5,   // 5 AM
};
