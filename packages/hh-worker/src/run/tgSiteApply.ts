import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../job/broadcast.types.js';

/** Removed: TG multi-site apply was a wrong fork. Kept stub so stale imports fail clearly. */
export async function runTgSiteApply(payload: TgSiteApplyParams, _broadcast: JobBroadcast): Promise<void> {
    throw new Error(
        `tgSiteApply removed (site=${payload.site}). Use HH via /tg/apply or the board contour.`,
    );
}
