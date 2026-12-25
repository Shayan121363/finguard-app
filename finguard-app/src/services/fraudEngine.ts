import { FRAUD_THRESHOLDS } from '../constants/categories';
import type { FraudAlert, RiskLevel, Transaction } from '../types/models';

export interface FraudEvaluationResult {
  isFlagged: boolean;
  alerts: Omit<FraudAlert, 'id' | 'created_at'>[];
}

export const FRAUD_DISCLAIMER =
  'FinGuard Anomaly Detection uses simulated, configurable rule-based heuristics for educational and personal-finance awareness. It is not a certified banking fraud detection system.';

/**
 * Evaluates a newly added transaction against the user's historical transactions
 * using explainable, rule-based anomaly checks.
 */
export function evaluateTransactionForAnomalies(
  candidate: Transaction,
  history: Transaction[]
): FraudEvaluationResult {
  if (candidate.type !== 'expense') {
    return { isFlagged: false, alerts: [] };
  }

  const alerts: Omit<FraudAlert, 'id' | 'created_at'>[] = [];
  const pastExpenses = history.filter(
    (t) => t.id !== candidate.id && t.type === 'expense'
  );

  // Rule 1: Unusually Large Transaction
  if (pastExpenses.length >= 3) {
    const avg =
      pastExpenses.reduce((sum, t) => sum + t.amount, 0) / pastExpenses.length;
    if (
      candidate.amount >= avg * FRAUD_THRESHOLDS.LARGE_AMOUNT_MULTIPLIER &&
      candidate.amount >= FRAUD_THRESHOLDS.MIN_LARGE_AMOUNT_ABSOLUTE
    ) {
      const ratio = (candidate.amount / Math.max(avg, 1)).toFixed(1);
      const risk: RiskLevel =
        candidate.amount >= avg * 4.5 ? 'high' : 'medium';
      alerts.push({
        user_id: candidate.user_id,
        transaction_id: candidate.id,
        risk_level: risk,
        rule_triggered: 'LARGE_AMOUNT_SPIKE',
        reason: `Amount ($${candidate.amount.toFixed(2)}) is ${ratio}x higher than your average expense ($${avg.toFixed(2)}).`,
        recommended_action: `Verify that you authorized the purchase at ${candidate.merchant}. If unrecognized, mark as suspicious and check your card statement.`,
        status: 'open',
      });
    }
  } else if (candidate.amount >= 1500) {
    alerts.push({
      user_id: candidate.user_id,
      transaction_id: candidate.id,
      risk_level: 'medium',
      rule_triggered: 'LARGE_AMOUNT_SPIKE',
      reason: `High-value expense ($${candidate.amount.toFixed(2)}) detected with limited baseline history.`,
      recommended_action: `Confirm this $${candidate.amount.toFixed(2)} charge at ${candidate.merchant} was intentional.`,
      status: 'open',
    });
  }

  // Rule 2: Duplicate Transaction within short window
  const candidateTime = new Date(candidate.transaction_date).getTime();
  const duplicate = pastExpenses.find((t) => {
    const diffMinutes =
      Math.abs(candidateTime - new Date(t.transaction_date).getTime()) / 60000;
    return (
      diffMinutes <= FRAUD_THRESHOLDS.DUPLICATE_WINDOW_MINUTES &&
      Math.abs(t.amount - candidate.amount) < 0.01 &&
      t.merchant.trim().toLowerCase() ===
        candidate.merchant.trim().toLowerCase()
    );
  });

  if (duplicate) {
    alerts.push({
      user_id: candidate.user_id,
      transaction_id: candidate.id,
      risk_level: 'high',
      rule_triggered: 'DUPLICATE_TRANSACTION',
      reason: `Identical $${candidate.amount.toFixed(2)} transaction at ${candidate.merchant} recorded within ${FRAUD_THRESHOLDS.DUPLICATE_WINDOW_MINUTES} minutes.`,
      recommended_action:
        'Check if you were double-charged or accidentally submitted the same expense twice.',
      status: 'open',
    });
  }

  // Rule 3: Unusual Spending Frequency (Velocity)
  const recentCount = pastExpenses.filter((t) => {
    const diffMinutes =
      Math.abs(candidateTime - new Date(t.transaction_date).getTime()) / 60000;
    return diffMinutes <= FRAUD_THRESHOLDS.FREQUENCY_WINDOW_MINUTES;
  }).length;

  if (recentCount + 1 >= FRAUD_THRESHOLDS.FREQUENCY_MAX_COUNT) {
    alerts.push({
      user_id: candidate.user_id,
      transaction_id: candidate.id,
      risk_level: 'medium',
      rule_triggered: 'HIGH_FREQUENCY_SPEND',
      reason: `${recentCount + 1} expense transactions logged within ${FRAUD_THRESHOLDS.FREQUENCY_WINDOW_MINUTES} minutes.`,
      recommended_action:
        'Review recent rapid charges to ensure no unauthorized burst activity occurred.',
      status: 'open',
    });
  }

  // Rule 4: Unexpected Category Spending
  const sameCategoryCount = pastExpenses.filter(
    (t) => t.category === candidate.category
  ).length;
  if (
    pastExpenses.length >= 4 &&
    sameCategoryCount === 0 &&
    candidate.amount >= FRAUD_THRESHOLDS.UNEXPECTED_CATEGORY_MIN_AMOUNT
  ) {
    alerts.push({
      user_id: candidate.user_id,
      transaction_id: candidate.id,
      risk_level: 'low',
      rule_triggered: 'UNEXPECTED_CATEGORY',
      reason: `First-time high-value expense ($${candidate.amount.toFixed(2)}) in "${candidate.category}".`,
      recommended_action: `Confirm this "${candidate.category}" purchase at ${candidate.merchant} aligns with your planned spending.`,
      status: 'open',
    });
  }

  // Rule 5: Unusual Off-Hours Pattern (1 AM - 5 AM)
  const hour = new Date(candidate.transaction_date).getHours();
  if (
    hour >= FRAUD_THRESHOLDS.OFF_HOURS_START &&
    hour < FRAUD_THRESHOLDS.OFF_HOURS_END &&
    candidate.amount >= 200
  ) {
    alerts.push({
      user_id: candidate.user_id,
      transaction_id: candidate.id,
      risk_level: 'medium',
      rule_triggered: 'OFF_HOURS_ACTIVITY',
      reason: `Transaction of $${candidate.amount.toFixed(2)} occurred during off-peak hours (${hour}:00).`,
      recommended_action:
        'Verify late-night purchase authorization if this is outside your normal routine.',
      status: 'open',
    });
  }

  return {
    isFlagged: alerts.length > 0,
    alerts,
  };
}
