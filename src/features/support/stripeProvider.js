/** Stripe 実装の PaymentProvider(release で実キー)。設計: docs/support/001_support_SPEC.md */
import Stripe from 'stripe';
import { WebhookSignatureError } from './paymentProvider';
export class StripePaymentProvider {
    webhookSecret;
    successUrl;
    cancelUrl;
    stripe;
    constructor(secretKey, webhookSecret, successUrl, cancelUrl) {
        this.webhookSecret = webhookSecret;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
        this.stripe = new Stripe(secretKey);
    }
    async createSupportCheckout(userId) {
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
        if (!session.url)
            throw new Error('stripe_no_url');
        return { url: session.url };
    }
    verifyWebhook(payload, signature) {
        try {
            const event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
            return { type: event.type, id: event.id };
        }
        catch {
            throw new WebhookSignatureError();
        }
    }
}
