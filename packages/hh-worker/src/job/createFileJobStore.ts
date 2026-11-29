import type { JobStorePort } from './jobStore.types.js';
import {
    JOBS_DIR,
    captchaAnswerPath,
    claimQueuedJob,
    enqueueGetFeedback,
    enqueueSendFeedback,
    enqueueSyncResume,
    enqueueTgIngest,
    listJobs,
    readJob,
    takeCaptchaAnswer,
    updateJob,
    writeCaptchaAnswer,
    writeJob,
} from './store.js';

/** Default file-backed JobStorePort (`.hh-jobs/`). */
export function createFileJobStore(): JobStorePort {
    return {
        jobsDir: JOBS_DIR,
        writeJob,
        readJob,
        updateJob,
        listJobs,
        claimQueuedJob,
        enqueueSendFeedback,
        enqueueGetFeedback,
        enqueueSyncResume,
        enqueueTgIngest,
        writeCaptchaAnswer,
        takeCaptchaAnswer,
        captchaAnswerPath,
    };
}
