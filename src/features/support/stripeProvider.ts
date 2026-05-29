/** Stripe 実装の PaymentProvider(release で実キー)。設計: docs/support/001_support_SPEC.md */
import Stripe from 'stripe';
import { WebhookSignatureError, type PaymentProvider, type WebhookEvent } from './paymentProvider';

export class StripePaymentProvider implements PaymentProvider {
  private stripe: Stripe;
  constructor(
    secretKey: string,
    private webhookSecret: string,
    private successUrl: string,
    private cancelUrl: string,
  ) {
    this.stripe = new Stripe(secretKey);
  }

  async createSupportCheckout(userId: string) {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'jpy',
            product_data: { name: '作者を支援(時間の家計簿)' },
            unit_amount: 100,
          },
          quantity: 1,
        },
      ],
      success_url: this.successUrl,
      cancel_url: this.cancelUrl,
      client_reference_id: userId,
    });
    if (!session.url) throw new Error('stripe_no_url');
    return { url: session.url };
  }

  verifyWebhook(payload: string, signature: string): WebhookEvent {
    try {
      const event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
      return { type: event.type, id: event.id };
    } catch {
      throw new WebhookSignatureError();
    }
  }
}
