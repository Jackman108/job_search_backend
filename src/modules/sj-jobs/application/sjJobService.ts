import type { BoardFeedbackRefreshParams, SjApplyParams, SjSerpParams } from '@market-hunter/contracts';
import {
    cancelJobsForUser,
    enqueueSjApply,
    enqueueSjFeedbackRefresh,
    enqueueSjSerp,
    spawnWorker,
} from '../../hh-jobs/index.js';

export function enqueueSjSerpJob(payload: SjSerpParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['sjSerp'] });
    const job = enqueueSjSerp(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function enqueueSjApplyJob(payload: SjApplyParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['sjApply', 'tgSiteApply'] });
    const job = enqueueSjApply(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function enqueueSjFeedbackRefreshJob(payload: BoardFeedbackRefreshParams): { jobId: string } {
    cancelJobsForUser(payload.userId, { kinds: ['sjFeedbackRefresh'] });
    const job = enqueueSjFeedbackRefresh(payload);
    spawnWorker(job.id);
    return { jobId: job.id };
}
