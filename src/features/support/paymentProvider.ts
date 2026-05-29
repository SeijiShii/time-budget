/**
 * PaymentProvider interface(injectable, O35)。実装は Stripe(release で実 SDK 配線)。
 * 設計: docs/support/001_support_SPEC.md / 002 PLAN Phase1。
 */
export interface CheckoutSession {
  url: string;
}

export interface WebhookEvent {
  type: string;
  id: string;
}

export interface PaymentProvider {
  /** 100円の支援 Checkout Session を作成。 */
  createSupportCheckout(userId: string): Promise<CheckoutSession>;
  /** 署名検証 → イベント。検証失敗は例外(SEC-005)。 */
  verifyWebhook(payload: string, signature: string): WebhookEvent;
}

export class WebhookSignatureError extends Error {
  constructor(msg = 'invalid_signature') {
    super(msg);
    this.name = 'WebhookSignatureError';
  }
}
