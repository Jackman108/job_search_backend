import { cancelJobsForUser, enqueueTgIngest, spawnWorker } from '../../hh-jobs/index.js';

/** One TG ingest at a time per user — supersede older queued/running. */
export function enqueueTgIngestJob(userId: string): { jobId: string } {
    cancelJobsForUser(userId, { kinds: ['tgIngest'] });
    const job = enqueueTgIngest({ userId });
    spawnWorker(job.id);
    return { jobId: job.id };
}
