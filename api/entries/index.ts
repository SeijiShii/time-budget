import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { listEntries, createEntry } from '../../src/features/time-entry/timeEntryService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['GET', 'POST'])) return;
  try {
    const db = getDb();
    const userId = await requireUserId(req);
    if (req.method === 'GET') {
      const { from, to, activityId } = req.query;
      return res.status(200).json(
        await listEntries(db, userId, {
          from: from ? String(from) : undefined,
          to: to ? String(to) : undefined,
          activityId: activityId ? String(activityId) : undefined,
        }),
      );
    }
    return res.status(201).json(await createEntry(db, userId, req.body));
  } catch (e) {
    return sendError(res, e);
  }
}
