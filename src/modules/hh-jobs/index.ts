import type express from 'express';
import { validateHhJobsConfig } from './module.config.js';
import { registerHhJobRoutes } from './http/hhJob.routes.js';

export { HhJobController } from './http/HhJobController.js';
export { hhJobsConfig } from './module.config.js';
export {
    DailyApplyCapError,
    enqueueApply,
    enqueueFeedbackRefresh,
    enqueueResumeSync,
    listUserJobs,
    stopUserJobs,
} from './application/hhJobService.js';
export { resolveHhApplyCredentials, type HhApplyCredentials } from './application/resolveHhApplyCredentials.js';
export {
    HH_RATE_LIMIT,
    delayBeforeApply,
    delayBetweenPages,
    readApplyCap,
    sleep,
    withJitter,
} from './domain/hhRateLimit.js';
export { toPublicJobListItem, toPublicJobStatus } from './domain/publicJob.js';
export { hhEnqueueRateLimit, resetHhEnqueueRateLimit } from './http/hhEnqueueRateLimit.js';
export { cancelJobsForUser } from './infrastructure/worker/cancelJobs.js';
export { spawnWorker } from './infrastructure/worker/spawnWorker.js';
export {
    JOBS_DIR,
    listJobs,
    enqueueTgIngest,
    enqueueTgSiteApply,
    enqueueSjSerp,
    enqueueSjApply,
    enqueueAvitoSerp,
    enqueueAvitoApply,
    enqueueJsJobSerp,
    enqueueJsJobApply,
    enqueueSjFeedbackRefresh,
    enqueueAvitoFeedbackRefresh,
    enqueueJsJobFeedbackRefresh,
} from './infrastructure/worker/jobStore.js';

/** Composition entry: validate config + mount HH job HTTP routes. */
export function register(app: express.Application): void {
    validateHhJobsConfig();
    registerHhJobRoutes(app);
}
