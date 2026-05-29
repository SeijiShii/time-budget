import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { listActivitiesWithStats, createActivity } from '../../src/features/activity/activityService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['GET', 'POST'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    if (req.method === 'GET') {
      return res.status(200).json(await listActivitiesWithStats(db, userId));
    }
    const { name } = req.body ?? {};
    return res.status(201).json(await createActivity(db, userId, name));
  } catch (e) {
    return sendError(res, e);
  }
}
