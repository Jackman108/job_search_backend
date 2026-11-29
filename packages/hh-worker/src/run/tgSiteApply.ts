import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../job/broadcast.types.js';
import { applyAvito } from './siteApply/avitoApply.js';
import { applyJsJob } from './siteApply/jsjobApply.js';
import { applySuperJob } from './siteApply/superjobApply.js';

/** Run non-HH board apply for TG P2 (detect → enqueue → here). */
export async function runTgSiteApply(payload: TgSiteApplyParams, broadcast: JobBroadcast): Promise<void> {
    broadcast.broadcast(`TG site apply ${payload.site} started`);
    switch (payload.site) {
        case 'superjob':
            await applySuperJob(payload, broadcast);
            return;
        case 'avito':
            await applyAvito(payload, broadcast);
            return;
        case 'jsjob':
            await applyJsJob(payload, broadcast);
            return;
        case 'hh':
            throw new Error('tgSiteApply must not run for hh — use sendFeedback');
        default:
            throw new Error(`unknown board site: ${(payload as TgSiteApplyParams).site}`);
    }
}
