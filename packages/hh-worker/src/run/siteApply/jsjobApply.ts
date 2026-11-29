import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';

/**
 * JS Job — test harness for JS-tagged / jsjob.* vacancies (P2 #3).
 * Always succeeds without external HTTP so adapter plumbing can be smoked.
 */
export async function applyJsJob(payload: TgSiteApplyParams, broadcast: JobBroadcast): Promise<void> {
    broadcast.broadcast(`JS Job test apply ok url=${payload.vacancyUrl}`);
    if (payload.testHarness === false) {
        // reserved for a future real board; harness is the default
    }
}
