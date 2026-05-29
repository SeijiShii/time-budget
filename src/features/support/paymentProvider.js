export class WebhookSignatureError extends Error {
    constructor(msg = 'invalid_signature') {
        super(msg);
        this.name = 'WebhookSignatureError';
    }
}
