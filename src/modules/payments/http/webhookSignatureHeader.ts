import type { IncomingHttpHeaders } from 'node:http';

/**
 * NOWPayments sends `x-nowpayments-sig`; legacy/tests may use `x-webhook-signature`.
 * Header names are lowercased by Node.
 */
export function readPaymentWebhookSignature(headers: IncomingHttpHeaders, paymentMethod?: string): string {
    const nowSig = headerFirst(headers['x-nowpayments-sig']);
    const generic = headerFirst(headers['x-webhook-signature']);
    const method = (paymentMethod || '').toLowerCase();
    if (method === 'crypto' || method === 'nowpayments') {
        return nowSig || generic || '';
    }
    return generic || nowSig || '';
}

function headerFirst(value: string | string[] | undefined): string {
    if (Array.isArray(value)) return String(value[0] || '').trim();
    return String(value || '').trim();
}
