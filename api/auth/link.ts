import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, requireUserId, sendError, allow } from '../_lib/runtime';
import { linkGuest } from '../../db/queries/linkGuest';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['POST'])) return;
  try {
    const userId = await requireUserId(req); // サインイン済 Clerk userId
    const { guestId } = req.body ?? {};
    if (typeof guestId !== 'string' || !guestId.startsWith('guest_')) {
      return res.status(400).json({ error: 'invalid_guest_id' });
    }
    const result = await linkGuest(getDb(), guestId, userId);
    return res.status(200).json(result);
  } catch (e) {
    return sendError(res, e);
  }
}
