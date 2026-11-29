import type {
    GetFeedbackParams,
    HhApplySummary,
    SendFeedbackParams,
    SyncResumeParams,
    TgIngestParams,
    TgSiteApplyParams,
} from './payload.js';

export type HhJobKind = 'sendFeedback' | 'getFeedback' | 'syncResume' | 'tgIngest' | 'tgSiteApply';

export type HhJobStatus = 'queued' | 'running' | 'done' | 'error' | 'cancelled';

/** Where a vacancy / apply job originated (also in applyAspect). */
export type VacancySource = 'hh' | 'telegram';

export interface HhJobBase {
    id: string;
    kind: HhJobKind;
    status: HhJobStatus;
    createdAt: string;
    /** Origin of the vacancy/apply path (TG deep-link sets telegram). */
    source?: VacancySource;
    startedAt?: string;
    finishedAt?: string;
    error?: string;
    userId: string;
    countersUpdated?: boolean;
    lastEvent?: string;
    lastEventAt?: string;
    captchaSrc?: string;
    captchaImagePath?: string;
    awaitingCaptcha?: boolean;
    captchaAnswer?: string;
    captchaRefreshRequested?: boolean;
    summary?: HhApplySummary;
}

export interface SendFeedbackJob extends HhJobBase {
    kind: 'sendFeedback';
    payload: SendFeedbackParams;
}

export interface GetFeedbackJob extends HhJobBase {
    kind: 'getFeedback';
    payload: GetFeedbackParams;
}

export interface SyncResumeJob extends HhJobBase {
    kind: 'syncResume';
    payload: SyncResumeParams;
}

export interface TgIngestJob extends HhJobBase {
    kind: 'tgIngest';
    payload: TgIngestParams;
}

export interface TgSiteApplyJob extends HhJobBase {
    kind: 'tgSiteApply';
    payload: TgSiteApplyParams;
}

export type HhJob = SendFeedbackJob | GetFeedbackJob | SyncResumeJob | TgIngestJob | TgSiteApplyJob;
