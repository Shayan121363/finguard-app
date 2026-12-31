import type { Config, Context } from '@netlify/functions';
import { evaluateTransactionForAnomalies } from '../../finguard-app/src/services/fraudEngine';
import type { Transaction } from '../../finguard-app/src/types/models';
import { handlePreflight, jsonResponse } from './cors';

export default async (req: Request, _context: Context) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  try {
    const body = (await req.json()) as {
      candidate?: Transaction;
      history?: Transaction[];
    };

    if (!body?.candidate || typeof body.candidate.amount !== 'number') {
      return jsonResponse({ error: 'Invalid candidate transaction payload' }, 400);
    }

    const result = evaluateTransactionForAnomalies(
      body.candidate,
      Array.isArray(body.history) ? body.history : []
    );

    return jsonResponse({
      source: 'netlify-backend',
      ...result,
    });
  } catch (err: any) {
    return jsonResponse(
      { error: err?.message || 'Failed to evaluate transaction' },
      500
    );
  }
};

export const config: Config = {
  path: '/api/fraud/evaluate',
  method: ['POST', 'OPTIONS'],
};
