import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireUserId, sendError, allow } from '../_lib/runtime';
import { createSupportCheckout } from '../../src/features/support/supportService';
import { StripePaymentProvider } from '../../src/features/support/stripeProvider';

function provider(origin: string) {
  return new StripePaymentProvider(
    process.env.STRIPE_SECRET_KEY ?? '',
    process.env.STRIPE_WEBHOOK_SECRET ?? '',
    `${origin}/?support=thanks`,
    `${origin}/`,
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!allow(req, res, ['POST'])) return;
  try {
    const userId = await requireUserId(req); // ゲストは AuthRequired(supportService 内で requireSignedIn)
    const origin = (req.headers.origin as string) ?? `https://${req.headers.host}`;
    const url = await createSupportCheckout(provider(origin), userId);
    return res.status(200).json({ url });
  } catch (e) {
    return sendError(res, e);
  }
}
