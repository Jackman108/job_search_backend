import type { JsJobApplyParams, JsJobSerpParams } from '@market-hunter/contracts';
import { cancelJobsForUser, enqueueJsJobApply, enqueueJsJobSerp, spawnWorker } from '../../hh-jobs/index.js';

export function enqueueJsJobSerpJob(payload: JsJobSerpParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['jsjobSerp'] });
    const job = enqueueJsJobSerp(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function enqueueJsJobApplyJob(payload: JsJobApplyParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['jsjobApply', 'tgSiteApply'] });
    const job = enqueueJsJobApply(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}
