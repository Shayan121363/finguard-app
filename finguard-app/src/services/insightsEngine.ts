import type {
  AIInsight,
  Budget,
  FraudAlert,
  Transaction,
} from '../types/models';
import { clamp, getCurrentMonthKey } from '../utils/formatters';

export interface FinancialSummary {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  savingsRate: number;
  healthScore: number;
  healthLabel: 'Excellent' | 'Good' | 'Fair' | 'Needs Attention';
}

export function computeFinancialSummary(
  transactions: Transaction[],
  budget: Budget | null,
  openAlerts: FraudAlert[]
): FinancialSummary {
  const currentMonth = getCurrentMonthKey();

  let totalIncome = 0;
  let totalExpenses = 0;
  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  for (const t of transactions) {
    const monthKey = t.transaction_date.slice(0, 7);
    if (t.type === 'income') {
      totalIncome += t.amount;
      if (monthKey === currentMonth) monthlyIncome += t.amount;
    } else {
      totalExpenses += t.amount;
      if (monthKey === currentMonth) monthlyExpenses += t.amount;
    }
  }

  const totalBalance = totalIncome - totalExpenses;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate =
    monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

  // Weighted Financial Health Score (0 - 100)
  // 1) Savings rate up to 50 pts (20%+ savings rate -> full 50)
  const savingsPts = clamp((savingsRate / 20) * 50, 0, 50);
  // 2) Budget adherence up to 35 pts
  let budgetPts = 25;
  if (budget && budget.total_limit > 0) {
    const util = monthlyExpenses / budget.total_limit;
    if (util <= 0.8) budgetPts = 35;
    else if (util <= 1.0) budgetPts = 22;
    else budgetPts = Math.max(0, 35 - (util - 1) * 50);
  }
  // 3) Security / anomaly posture up to 15 pts (-5 per open alert)
  const securityPts = clamp(15 - openAlerts.length * 5, 0, 15);

  const healthScore = Math.round(clamp(savingsPts + budgetPts + securityPts, 0, 100));
  const healthLabel =
    healthScore >= 80
      ? 'Excellent'
      : healthScore >= 60
      ? 'Good'
      : healthScore >= 40
      ? 'Fair'
      : 'Needs Attention';

  return {
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate,
    healthScore,
    healthLabel,
  };
}

/**
 * Local explainable AI-style financial insights engine (works 100% offline, no paid API).
 */
export function generateLocalInsights(
  transactions: Transaction[],
  budget: Budget | null,
  openAlerts: FraudAlert[]
): AIInsight[] {
  const insights: AIInsight[] = [];
  const now = new Date();
  const currMonth = getCurrentMonthKey();
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  const currByCat: Record<string, number> = {};
  const prevByCat: Record<string, number> = {};
  let currIncome = 0;
  let currExpense = 0;
  let prevIncome = 0;
  let prevExpense = 0;

  for (const t of transactions) {
    const m = t.transaction_date.slice(0, 7);
    if (m === currMonth) {
      if (t.type === 'income') currIncome += t.amount;
      else {
        currExpense += t.amount;
        currByCat[t.category] = (currByCat[t.category] || 0) + t.amount;
      }
    } else if (m === prevMonth) {
      if (t.type === 'income') prevIncome += t.amount;
      else {
        prevExpense += t.amount;
        prevByCat[t.category] = (prevByCat[t.category] || 0) + t.amount;
      }
    }
  }

  // 1. Category MoM Spike Insight
  for (const [cat, currAmt] of Object.entries(currByCat)) {
    const prevAmt = prevByCat[cat] || 0;
    if (prevAmt > 0) {
      const pct = Math.round(((currAmt - prevAmt) / prevAmt) * 100);
      if (pct >= 15) {
        insights.push({
          id: `cat-spike-${cat}`,
          title: `${cat} Spending Up`,
          message: `Your ${cat} expenses increased by ${pct}% compared to last month.`,
          tone: 'warning',
          metric: `+${pct}%`,
        });
      }
    }
  }

  // 2. Budget Proximity Insight
  if (budget) {
    for (const bc of budget.categories) {
      const spent = currByCat[bc.category] || 0;
      const pct = Math.round((spent / bc.limit_amount) * 100);
      if (pct >= 80) {
        insights.push({
          id: `budget-warn-${bc.category}`,
          title:
            pct >= 100
              ? `${bc.category} Budget Exceeded`
              : `Approaching ${bc.category} Limit`,
          message:
            pct >= 100
              ? `You exceeded your ${bc.category} budget (${pct}% used). Consider pausing non-essential purchases.`
              : `You have used ${pct}% of your monthly ${bc.category} budget.`,
          tone: 'warning',
          metric: `${pct}%`,
        });
      }
    }
  }

  // 3. Savings Rate Insight
  const currRate = currIncome > 0 ? ((currIncome - currExpense) / currIncome) * 100 : 0;
  const prevRate = prevIncome > 0 ? ((prevIncome - prevExpense) / prevIncome) * 100 : 0;

  if (currRate >= 20) {
    insights.push({
      id: 'savings-strong',
      title: 'Healthy Savings Rate',
      message:
        currRate > prevRate && prevIncome > 0
          ? `Your savings rate improved to ${currRate.toFixed(0)}% this month. Keep automating transfers to your goals.`
          : `You are saving ${currRate.toFixed(0)}% of your monthly income, meeting the 20% benchmark.`,
      tone: 'positive',
      metric: `${currRate.toFixed(0)}%`,
    });
  } else if (currIncome > 0) {
    insights.push({
      id: 'savings-low',
      title: 'Opportunity to Boost Savings',
      message: `Your current savings rate is ${Math.max(0, currRate).toFixed(0)}%. Reducing top discretionary categories by 10% could add $${(currExpense * 0.1).toFixed(0)}/mo.`,
      tone: 'info',
      metric: `${Math.max(0, currRate).toFixed(0)}%`,
    });
  }

  // 4. Fraud Alert Summary Insight
  if (openAlerts.length > 0) {
    insights.push({
      id: 'fraud-open',
      title: 'Security Review Recommended',
      message: `You have ${openAlerts.length} unreviewed anomaly alert${openAlerts.length > 1 ? 's' : ''}. Review them to keep your ledger verified.`,
      tone: 'warning',
      metric: `${openAlerts.length} Open`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: 'baseline-steady',
      title: 'Spending Pattern Steady',
      message: 'Your spending and budget utilization are well balanced this month.',
      tone: 'positive',
    });
  }

  return insights;
}
