import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, allow } from '../_lib/runtime';
import { handleHubServiceInfo, SERVICE_INFO_PATH } from '../../src/features/service-info/route';

/**
 * service-hub 連携 (O48): GET /api/hub/service-info。
 * HUB 共通シークレット HUB_SERVICE_INFO_SECRET で保護 (ユーザー認証 requireUserId は使わない)。
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['GET'])) return;
  const auth = req.headers.authorization;
  const result = await handleHubServiceInfo({
    method: req.method ?? 'GET',
    path: SERVICE_INFO_PATH,
    authHeader: Array.isArray(auth) ? auth[0] : auth,
    db: getDb(),
    expectedSecret: process.env.HUB_SERVICE_INFO_SECRET,
  });
  if (!result) {
    res.status(404).json({ error: 'not_found' });
    return;
  }
  res.status(result.status).json(result.body);
}
