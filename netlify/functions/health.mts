import type { Config, Context } from '@netlify/functions';
import { handlePreflight, jsonResponse } from './cors';

export default async (req: Request, _context: Context) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  const supabaseUrl = Netlify.env.get('EXPO_PUBLIC_SUPABASE_URL') || '';
  const supabaseConfigured = Boolean(supabaseUrl) && !supabaseUrl.includes('your-project');

  return jsonResponse({
    status: 'ok',
    service: 'finguard-netlify-backend',
    supabaseConfigured,
    timestamp: new Date().toISOString(),
  });
};

export const config: Config = {
  path: '/api/health',
  method: ['GET', 'OPTIONS'],
};
