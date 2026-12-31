import type { Config, Context } from '@netlify/functions';
import {
  computeFinancialSummary,
  generateLocalInsights,
} from '../../finguard-app/src/services/insightsEngine';
import type {
  Budget,
  FraudAlert,
  Transaction,
} from '../../finguard-app/src/types/models';
import { handlePreflight, jsonResponse } from './cors';

export default async (req: Request, _context: Context) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  try {
    const body = (await req.json()) as {
      transactions?: Transaction[];
      budget?: Budget | null;
      openAlerts?: FraudAlert[];
    };

    const transactions = Array.isArray(body?.transactions) ? body.transactions : [];
    const budget = body?.budget ?? null;
    const openAlerts = Array.isArray(body?.openAlerts) ? body.openAlerts : [];

    const summary = computeFinancialSummary(transactions, budget, openAlerts);
    const insights = generateLocalInsights(transactions, budget, openAlerts);

    return jsonResponse({
      source: 'netlify-backend',
      summary,
      insights,
    });
  } catch (err: any) {
    return jsonResponse(
      { error: err?.message || 'Failed to compute insights' },
      500
    );
  }
};

export const config: Config = {
  path: '/api/insights',
  method: ['POST', 'OPTIONS'],
};
