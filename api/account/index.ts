import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { purgeOwnerData } from '../../src/features/account/accountService';

/**
 * DELETE /api/account — 認証 owner(Clerk sub or x-guest-id)の全データを削除。
 * 設計: docs/legal/revise_audit001_20260617_self-service-deletion/001_REVISE_SPEC.md
 * owner-scope は purgeOwnerData が WHERE user_id で厳格化(他人のデータは消さない)。
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['DELETE'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    return res.status(200).json(await purgeOwnerData(db, userId));
  } catch (e) {
    return sendError(res, e);
  }
}
