import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readPaymentWebhookSignature } from './webhookSignatureHeader.js';

describe('readPaymentWebhookSignature', () => {
    it('prefers x-nowpayments-sig for crypto', () => {
        assert.equal(
            readPaymentWebhookSignature({ 'x-nowpayments-sig': 'np', 'x-webhook-signature': 'legacy' }, 'crypto'),
            'np',
        );
    });

    it('falls back to x-webhook-signature', () => {
        assert.equal(readPaymentWebhookSignature({ 'x-webhook-signature': 'legacy' }, 'crypto'), 'legacy');
    });

    it('prefers generic header for webpay', () => {
        assert.equal(
            readPaymentWebhookSignature({ 'x-nowpayments-sig': 'np', 'x-webhook-signature': 'wp' }, 'webpay'),
            'wp',
        );
    });
});
