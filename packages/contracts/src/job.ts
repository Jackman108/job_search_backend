import type {
    AvitoApplyParams,
    AvitoSerpParams,
    BoardFeedbackRefreshParams,
    GetFeedbackParams,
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

export type HhJobKind =
    | 'sendFeedback'
    | 'getFeedback'
    | 'syncResume'
    | 'tgIngest'
    | 'tgSiteApply'
    | 'sjSerp'
    | 'sjApply'
    | 'avitoSerp'
    | 'avitoApply'
    | 'jsjobSerp'
    | 'jsjobApply'
    | 'sjFeedbackRefresh'
    | 'avitoFeedbackRefresh'
    | 'jsjobFeedbackRefresh';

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

export interface SjSerpJob extends HhJobBase {
    kind: 'sjSerp';
    payload: SjSerpParams;
}

export interface SjApplyJob extends HhJobBase {
    kind: 'sjApply';
    payload: SjApplyParams;
}

export interface AvitoSerpJob extends HhJobBase {
    kind: 'avitoSerp';
    payload: AvitoSerpParams;
}

export interface AvitoApplyJob extends HhJobBase {
    kind: 'avitoApply';
    payload: AvitoApplyParams;
}

export interface JsJobSerpJob extends HhJobBase {
    kind: 'jsjobSerp';
    payload: JsJobSerpParams;
}

export interface JsJobApplyJob extends HhJobBase {
    kind: 'jsjobApply';
    payload: JsJobApplyParams;
}

export interface SjFeedbackRefreshJob extends HhJobBase {
    kind: 'sjFeedbackRefresh';
    payload: BoardFeedbackRefreshParams;
}

export interface AvitoFeedbackRefreshJob extends HhJobBase {
    kind: 'avitoFeedbackRefresh';
    payload: BoardFeedbackRefreshParams;
}

export interface JsJobFeedbackRefreshJob extends HhJobBase {
    kind: 'jsjobFeedbackRefresh';
    payload: BoardFeedbackRefreshParams;
}

export type HhJob =
    | SendFeedbackJob
    | GetFeedbackJob
    | SyncResumeJob
    | TgIngestJob
    | TgSiteApplyJob
    | SjSerpJob
    | SjApplyJob
    | AvitoSerpJob
    | AvitoApplyJob
    | JsJobSerpJob
    | JsJobApplyJob
    | SjFeedbackRefreshJob
    | AvitoFeedbackRefreshJob
    | JsJobFeedbackRefreshJob;
