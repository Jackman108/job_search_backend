import type { VacancySource } from '@market-hunter/contracts';
import type { GetFeedbackParams, SendFeedbackParams, SyncResumeParams } from '../../../../interface/index.js';
import { logger } from '../../../../utils/logger.js';
import { enqueueGetFeedback, enqueueSendFeedback, enqueueSyncResume } from './jobStore.js';
import { spawnWorker } from './spawnWorker.js';

/** Queue HH Puppeteer work in a detached process so the API process stays up if Chrome dies. */
export function queueSendFeedback(
    payload: SendFeedbackParams,
    opts?: { source?: VacancySource },
): { jobId: string } {
    const job = enqueueSendFeedback(payload, opts);
    logger.info('HH job queued (sendFeedback /start)', {
        jobId: job.id,
        userId: payload.userId,
        position: payload.position,
        source: opts?.source || 'hh',
    });
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function queueGetFeedback(payload: GetFeedbackParams): { jobId: string } {
    const job = enqueueGetFeedback(payload);
    logger.info('HH job queued (getFeedback /refresh)', {
        jobId: job.id,
        userId: payload.userId,
    });
    spawnWorker(job.id);
    return { jobId: job.id };
}

export function queueSyncResume(payload: SyncResumeParams): { jobId: string } {
    const job = enqueueSyncResume(payload);
    logger.info('HH job queued (syncResume /sync-resume)', {
        jobId: job.id,
        userId: payload.userId,
    });
    spawnWorker(job.id);
    return { jobId: job.id };
}
