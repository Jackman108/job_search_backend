import type { SjApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';
import { applySuperJob } from '../siteApply/superjobApply.js';

/** SuperJob single-vacancy apply in sj contour (reuses API adapter). */
export async function runSjApply(payload: SjApplyParams, broadcast: JobBroadcast): Promise<void> {
    await applySuperJob(
        {
            userId: payload.userId,
            site: 'superjob',
            vacancyUrl: payload.vacancyUrl,
            title: payload.title,
            message: payload.message,
        },
        broadcast,
    );
}
