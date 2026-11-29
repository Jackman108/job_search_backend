import type { TgSiteApplyParams } from '@market-hunter/contracts';
import { cancelJobsForUser, enqueueTgSiteApply, spawnWorker } from '../../hh-jobs/index.js';

export function enqueueTgSiteApplyJob(payload: TgSiteApplyParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['tgSiteApply', 'sendFeedback'] });
    const job = enqueueTgSiteApply(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}
