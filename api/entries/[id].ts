import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { deleteEntry } from '../../src/features/time-entry/timeEntryService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['DELETE'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    await deleteEntry(db, userId, String(req.query.id));
    return res.status(204).end();
  } catch (e) {
    return sendError(res, e);
  }
}
