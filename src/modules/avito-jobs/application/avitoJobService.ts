import type { AvitoApplyParams, AvitoSerpParams, BoardFeedbackRefreshParams } from '@market-hunter/contracts';
import {
    cancelJobsForUser,
    enqueueAvitoApply,
    enqueueAvitoFeedbackRefresh,
    enqueueAvitoSerp,
    spawnWorker,
} from '../../hh-jobs/index.js';

export function enqueueAvitoSerpJob(payload: AvitoSerpParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['avitoSerp'] });
    const job = enqueueAvitoSerp(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function enqueueAvitoApplyJob(payload: AvitoApplyParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['avitoApply', 'tgSiteApply'] });
    const job = enqueueAvitoApply(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function enqueueAvitoFeedbackRefreshJob(payload: BoardFeedbackRefreshParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['avitoFeedbackRefresh'] });
    const job = enqueueAvitoFeedbackRefresh(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}
