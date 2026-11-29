export type { BoardSite } from './boardSite.js';
export { BOARD_SITE_PRIORITY, isBoardSite } from './boardSite.js';
export type { BoardContourSite, BoardFeedbackRow, BoardVacancyRow } from './boardVacancy.js';
export type {
    AvitoApplyParams,
    AvitoSerpParams,
    BoardFeedbackRefreshParams,
    GetFeedbackParams,
    HhApplyEndReason,
    HhApplySummary,
    JsJobApplyParams,
    JsJobSerpParams,
    SendFeedbackParams,
    SjApplyParams,
    SjSerpParams,
    SyncResumeParams,
    TgIngestParams,
    TgSiteApplyParams,
} from './payload.js';
export type {
    AvitoApplyJob,
    AvitoFeedbackRefreshJob,
    AvitoSerpJob,
    GetFeedbackJob,
    HhJob,
    HhJobBase,
    HhJobKind,
    HhJobStatus,
    JsJobApplyJob,
    JsJobFeedbackRefreshJob,
    JsJobSerpJob,
    SendFeedbackJob,
    SjApplyJob,
    SjFeedbackRefreshJob,
    SjSerpJob,
    SyncResumeJob,
    TgIngestJob,
    TgSiteApplyJob,
    VacancySource,
} from './job.js';
export type {
    CaptchaAnswerBody,
    HhJobListItem,
    HhJobQueuedResponse,
    HhJobStatusResponse,
    RefreshScriptBody,
    StartScriptBody,
    StopScriptBody,
    StopScriptResponse,
    SyncResumeBody,
} from './http.js';
export type { ApplyFeedbackStatus, ApplyJob, ApplyJobKind, StatusMapper } from './applyAspect.js';
export { mapFeedbackStatus, pickBestFeedbackStatus } from './mapFeedbackStatus.js';
