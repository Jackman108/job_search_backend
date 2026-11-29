import type {
    GetFeedbackJob,
    GetFeedbackParams,
    HhJob,
    SendFeedbackJob,
    SendFeedbackParams,
    SyncResumeJob,
    SyncResumeParams,
    TgIngestJob,
    TgIngestParams,
    VacancySource,
} from '@market-hunter/contracts';

/**
 * Job progress SoT port (Apply-aspect S5a/S5b).
 * File store remains claim/read SoT. With `HH_JOB_STORE=redis`, writes also mirror
 * JSON to Redis and publish queued ids to Bull (`mh-hh-jobs`) for S5c consumers.
 */
export type JobStorePort = {
    readonly jobsDir: string;
    writeJob(job: HhJob): void;
    readJob(id: string): HhJob | null;
    updateJob(id: string, patch: Partial<HhJob>): HhJob;
    listJobs(): HhJob[];
    claimQueuedJob(id: string): HhJob | null;
    enqueueSendFeedback(payload: SendFeedbackParams, opts?: { source?: VacancySource }): SendFeedbackJob;
    enqueueGetFeedback(payload: GetFeedbackParams): GetFeedbackJob;
    enqueueSyncResume(payload: SyncResumeParams): SyncResumeJob;
    enqueueTgIngest(payload: TgIngestParams): TgIngestJob;
    writeCaptchaAnswer(id: string, answer: string): void;
    takeCaptchaAnswer(id: string): string | null;
    captchaAnswerPath(id: string): string;
};
