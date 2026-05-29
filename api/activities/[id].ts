import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { renameActivity, archiveActivity } from '../../src/features/activity/activityService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['PATCH'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    const id = String(req.query.id);
    const { name, archived } = req.body ?? {};
    if (archived === true) return res.status(200).json(await archiveActivity(db, userId, id));
    return res.status(200).json(await renameActivity(db, userId, id, name));
  } catch (e) {
    return sendError(res, e);
  }
}
