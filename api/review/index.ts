import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { getReview } from '../../src/features/review/reviewService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['GET'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    const { from, to } = req.query;
    return res.status(200).json(
      await getReview(db, userId, {
        from: from ? String(from) : undefined,
        to: to ? String(to) : undefined,
      }),
    );
  } catch (e) {
    return sendError(res, e);
  }
}
