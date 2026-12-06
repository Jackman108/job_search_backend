/** Shared HH job payloads (API enqueue ↔ worker). Password must be empty on disk (S2). */

import type { BoardSite } from './boardSite.js';

export interface GetFeedbackParams {
    userId: string;
    email: string;
    password: string;
}

export interface SendFeedbackParams {
    userId: string;
    email: string;
    password: string;
    position: string;
    message: string;
    vacancyUrl: string;
    dryRun?: boolean;
    applyCap?: number;
}

export interface SyncResumeParams {
    userId: string;
    email: string;
    password: string;
}

/** Telegram channel poll once (no HH credentials). */
export interface TgIngestParams {
    userId: string;
}

/** Non-HH (or routed) board apply from TG inbox — worker runs site adapter. */
export interface TgSiteApplyParams {
    userId: string;
    site: BoardSite;
    vacancyUrl: string;
    title?: string;
    message?: string;
    /** When true, jsjob harness must succeed without external HTTP. */
    testHarness?: boolean;
}

/** SuperJob vacancy search → sj_vacancies. */
export interface SjSerpParams {
    userId: string;
    keyword: string;
    /** Page size (API `count`), default 20, max 100. */
    count?: number;
    /** 0-based page. */
    page?: number;
}

/** SuperJob apply one vacancy via API (sj contour). */
export interface SjApplyParams {
    userId: string;
    vacancyUrl: string;
    title?: string;
    message?: string;
}

/** Avito vacancy search → avito_vacancies (harness or AVITO_SERP_URL). */
export interface AvitoSerpParams {
    userId: string;
    keyword: string;
    count?: number;
}

/** Avito apply one vacancy (manual/partner gate via AVITO_APPLY_MODE). */
export interface AvitoApplyParams {
    userId: string;
    vacancyUrl: string;
    title?: string;
    message?: string;
}

/** JS Job harness SERP → jsjob_vacancies. */
export interface JsJobSerpParams {
    userId: string;
    keyword: string;
    count?: number;
}

/** JS Job harness apply one vacancy URL. */
export interface JsJobApplyParams {
    userId: string;
    vacancyUrl: string;
    title?: string;
    message?: string;
}

/** Refresh board feedback table for the user (site contour). */
export interface BoardFeedbackRefreshParams {
    userId: string;
}

/** Why the apply loop finished (done-modal copy). */
export type HhApplyEndReason = 'last_page' | 'page_cap' | 'apply_cap' | 'dry_run' | 'stopped' | 'aborted';

/** Apply-run totals persisted on the job file (start found + finish modal). */
export interface HhApplySummary {
    /** max(foundListed, processed) — never undercounts success+skip+fail. */
    found?: number;
    /** SERP header «Найдено N» after filters. */
    foundListed?: number;
    /** Page-1 applyable cards not already in DB (after virtualization warm). */
    applyablePage1?: number;
    /** Unique SERP applyable cards already in DB seen this run (not total DB size). */
    alreadyInDb?: number;
    success: number;
    skipped: number;
    failed: number;
    pages: number;
    endReason?: HhApplyEndReason;
    failReasons?: Record<string, number>;
}
