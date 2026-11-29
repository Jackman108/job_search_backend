import type { TgOutreachSendMode } from './domain/types.js';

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
    const mode = resolveSendMode();
    if (mode === 'smtp') {
        // Phase 1: SMTP not wired — callers must reject until SMTP env lands.
    }
}
