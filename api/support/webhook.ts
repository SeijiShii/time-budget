import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb, sendError, allow } from '../_lib/runtime';
import { handleSupportWebhook } from '../../src/features/support/supportService';
import { StripePaymentProvider } from '../../src/features/support/stripeProvider';

// Stripe 署名検証には raw body が必要(SEC-005)
export const config = { api: { bodyParser: false } };

function readRaw(req: VercelRequest): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['POST'])) return;
  try {
    const sig = req.headers['stripe-signature'];
    const signature = (Array.isArray(sig) ? sig[0] : sig) ?? '';
    const payload = await readRaw(req);
    const provider = new StripePaymentProvider(
      process.env.STRIPE_SECRET_KEY ?? '',
      process.env.STRIPE_WEBHOOK_SECRET ?? '',
      '',
      '',
    );
    await handleSupportWebhook(getDb(), provider, payload, signature);
    return res.status(204).end();
  } catch (e) {
    return sendError(res, e);
  }
}
