import type {
  Budget,
  FraudAlert,
  Transaction,
  AIInsight,
} from '../types/models';
import {
  evaluateTransactionForAnomalies,
  type FraudEvaluationResult,
} from './fraudEngine';
import {
  computeFinancialSummary,
  generateLocalInsights,
  type FinancialSummary,
} from './insightsEngine';

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL || '';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
export const isBackendApiConfigured =
  Boolean(API_BASE_URL) && !API_BASE_URL.includes('your-backend');

async function postJson<T>(path: string, body: unknown, timeoutMs = 4500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`API ${path} failed with status ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  service?: string;
}> {
  if (!isBackendApiConfigured) return { ok: false };
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { status?: string; service?: string };
    return { ok: data.status === 'ok', service: data.service };
  } catch {
    return { ok: false };
  }
}

export async function evaluateTransactionViaBackend(
  candidate: Transaction,
  history: Transaction[]
): Promise<FraudEvaluationResult> {
  if (isBackendApiConfigured) {
    try {
      const data = await postJson<FraudEvaluationResult>('/api/fraud/evaluate', {
        candidate,
        history,
      });
      if (typeof data?.isFlagged === 'boolean' && Array.isArray(data?.alerts)) {
        return data;
      }
    } catch {
      // Fallback to local rule engine if offline or unreachable
    }
  }
  return evaluateTransactionForAnomalies(candidate, history);
}

export async function fetchInsightsViaBackend(
  transactions: Transaction[],
  budget: Budget | null,
  openAlerts: FraudAlert[]
): Promise<{ summary: FinancialSummary; insights: AIInsight[] }> {
  if (isBackendApiConfigured) {
    try {
      const data = await postJson<{
        summary?: FinancialSummary;
        insights?: AIInsight[];
      }>('/api/insights', { transactions, budget, openAlerts });
      if (data?.summary && Array.isArray(data?.insights)) {
        return { summary: data.summary, insights: data.insights };
      }
    } catch {
      // Fallback to local insights engine if offline or unreachable
    }
  }
  return {
    summary: computeFinancialSummary(transactions, budget, openAlerts),
    insights: generateLocalInsights(transactions, budget, openAlerts),
  };
}
