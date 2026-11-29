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
 * Job progress SoT port (Apply-aspect S5a).
 * File store is the default; Redis/Bull adapter plugs in later when concurrency hurts.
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
