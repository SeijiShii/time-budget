import { verifyToken } from '@clerk/backend';
import { createDb } from '../../db/client';
import { NotFoundError, AuthRequiredError } from '../../src/features/auth/ownership';
import { ZodError } from 'zod';
import { WebhookSignatureError } from '../../src/features/support/paymentProvider';
let _db = null;
export function getDb() {
    if (!_db) {
        const url = process.env.DATABASE_URL;
        if (!url)
            throw new Error('DATABASE_URL is not set');
        _db = createDb(url);
    }
    return _db;
}
/** Clerk セッション → userId。無ければ x-guest-id (guest_ 接頭辞) を返す。 */
export async function requireUserId(req) {
    const auth = req.headers.authorization;
    const token = auth?.startsWith('Bearer ') ? auth.slice(7) : undefined;
    if (token && process.env.CLERK_SECRET_KEY) {
        try {
            const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
            if (payload.sub)
                return payload.sub;
        }
        catch {
            /* fall through to guest */
        }
    }
    const guest = req.headers['x-guest-id'];
    const gid = Array.isArray(guest) ? guest[0] : guest;
    if (gid && gid.startsWith('guest_'))
        return gid;
    throw new AuthRequiredError('no_identity');
}
/** サービス層の例外を HTTP に変換。 */
export function sendError(res, err) {
    if (err instanceof NotFoundError)
        res.status(404).json({ error: 'not_found' });
    else if (err instanceof AuthRequiredError)
        res.status(401).json({ error: 'auth_required' });
    else if (err instanceof WebhookSignatureError)
        res.status(400).json({ error: 'invalid_signature' });
    else if (err instanceof ZodError)
        res.status(400).json({ error: 'validation', issues: err.issues });
    else {
        console.error(err);
        res.status(500).json({ error: 'internal' });
    }
}
export function allow(req, res, methods) {
    if (!methods.includes(req.method ?? '')) {
        res.setHeader('Allow', methods.join(', '));
        res.status(405).json({ error: 'method_not_allowed' });
        return false;
    }
    return true;
}
