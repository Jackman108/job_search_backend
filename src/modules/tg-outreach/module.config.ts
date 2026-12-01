import type { TgOutreachSendMode } from './domain/types.js';
import { readSmtpConfig } from './infra/smtpMailer.js';

export const tgOutreachConfig = {
    defaultListLimit: 50,
    maxListLimit: 200,
    maxDraftBatch: 50,
};

export function resolveSendMode(raw?: string | null): TgOutreachSendMode {
    const v = (raw || process.env.TG_OUTREACH_SEND_MODE || 'log').trim().toLowerCase();
    if (v === 'mailto') return 'mailto';
    if (v === 'smtp') return 'smtp';
    return 'log';
}

export function validateTgOutreachConfig(): void {
    if (resolveSendMode() === 'smtp' && !readSmtpConfig()) {
        // Soft warn at boot — send endpoint still returns SMTP_NOT_CONFIGURED.
        console.warn('[tg-outreach] TG_OUTREACH_SEND_MODE=smtp but SMTP_HOST/USER/PASS incomplete');
    }
}
