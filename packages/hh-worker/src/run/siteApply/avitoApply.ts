import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';

/**
 * Avito Работа — no stable public apply API for consumers.
 * AVITO_APPLY_MODE=open → complete with manual_required (plumbing smoke).
 * Default → explicit error (partner/ToS gate).
 */
export async function applyAvito(payload: TgSiteApplyParams, broadcast: JobBroadcast): Promise<void> {
    const mode = (process.env.AVITO_APPLY_MODE || '').trim().toLowerCase();
    if (mode === 'open' || mode === 'manual') {
        broadcast.broadcast(`Avito manual_required ${payload.vacancyUrl}`);
        return;
    }
    throw new Error(
        'AVITO_PARTNER_ONLY: set AVITO_APPLY_MODE=open for manual deep-link complete, or integrate partner API.',
    );
}
