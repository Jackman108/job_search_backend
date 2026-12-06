import fs from 'fs';
import path from 'path';
import type {
    GetFeedbackParams,
    HhJob,
    HhJobListItem,
    HhJobStatusResponse,
    SendFeedbackParams,
    SyncResumeParams,
    VacancySource,
} from '@market-hunter/contracts';
import { isPathInsideJobsDir, isValidHhJobId } from '@market-hunter/hh-worker/job';
import { cancelJobsForUser } from '../infrastructure/worker/cancelJobs.js';
import { queueGetFeedback, queueSendFeedback, queueSyncResume } from '../infrastructure/worker/enqueue.js';
import { JOBS_DIR, listJobs, readJob, updateJob, writeCaptchaAnswer } from '../infrastructure/worker/jobStore.js';
import { hhJobsConfig } from '../module.config.js';
import { checkDailyApplyCap } from '../domain/dailyApplyCap.js';
import { toPublicJobListItem, toPublicJobStatus } from '../domain/publicJob.js';

/**
 * Security-lite: at most one active HH job per user (all kinds).
 * Older queued/running jobs are cancelled before enqueue.
 */
function supersedeAllActive(userId: string): void {
    cancelJobsForUser(userId);
}

export class DailyApplyCapError extends Error {
    readonly status = 429 as const;
    constructor(message: string) {
        super(message);
        this.name = 'DailyApplyCapError';
    }
}

export function enqueueApply(payload: SendFeedbackParams, opts?: { source?: VacancySource }): { jobId: string } {
    const gate = checkDailyApplyCap(payload.userId);
    if (!gate.ok) throw new DailyApplyCapError(gate.message);
    const capped =
        typeof payload.applyCap === 'number' && payload.applyCap > 0
            ? Math.min(Math.floor(payload.applyCap), gate.remaining)
            : gate.remaining;
    supersedeAllActive(payload.userId);
    return queueSendFeedback({ ...payload, applyCap: capped }, opts);
}

export function enqueueFeedbackRefresh(payload: GetFeedbackParams): { jobId: string } {
    supersedeAllActive(payload.userId);
    return queueGetFeedback(payload);
}

export function enqueueResumeSync(payload: SyncResumeParams): { jobId: string } {
    supersedeAllActive(payload.userId);
    return queueSyncResume(payload);
}

export function stopUserJobs(
    userId: string,
    options?: { kinds?: ReadonlyArray<'sendFeedback' | 'getFeedback' | 'syncResume'> },
) {
    return cancelJobsForUser(userId, options);
}

export function listUserJobs(userId: string, limitRaw?: number): HhJobListItem[] {
    const limit = Number.isFinite(limitRaw)
        ? Math.min(hhJobsConfig.maxListLimit, Math.max(1, Math.floor(limitRaw!)))
        : hhJobsConfig.defaultListLimit;
    return listJobs()
        .filter((job) => job.userId === userId)
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .slice(0, limit)
        .map(toPublicJobListItem);
}

export type JobErr = { ok: false; status: 400 | 403 | 404 | 409; message: string };
export type OwnedJob = { ok: true; job: HhJob };

export function getOwnedJob(jobId: string, userId: string): OwnedJob | JobErr {
    if (!isValidHhJobId(jobId)) return { ok: false, status: 400, message: 'Invalid job id.' };
    const job = readJob(jobId);
    if (!job) return { ok: false, status: 404, message: 'Job not found.' };
    if (job.userId !== userId) return { ok: false, status: 403, message: 'Forbidden.' };
    return { ok: true, job };
}

export function getPublicJobStatus(jobId: string, userId: string): { ok: true; body: HhJobStatusResponse } | JobErr {
    const owned = getOwnedJob(jobId, userId);
    if (!owned.ok) return owned;
    return { ok: true, body: toPublicJobStatus(owned.job) };
}

export type JobActionOk = { ok: true; jobId: string };

export function requestCaptchaRefresh(jobId: string, userId: string): JobActionOk | JobErr {
    const owned = getOwnedJob(jobId, userId);
    if (!owned.ok) return owned;
    if (!owned.job.awaitingCaptcha || owned.job.status !== 'running') {
        return { ok: false, status: 409, message: 'Job is not awaiting CAPTCHA.' };
    }
    updateJob(jobId, {
        captchaRefreshRequested: true,
        lastEvent: 'CAPTCHA refresh requested',
        lastEventAt: new Date().toISOString(),
    });
    return { ok: true, jobId };
}

export function submitCaptchaAnswer(jobId: string, userId: string, answer: string): JobActionOk | JobErr {
    const owned = getOwnedJob(jobId, userId);
    if (!owned.ok) return owned;
    if (owned.job.status !== 'running') {
        return { ok: false, status: 409, message: `Job is not running (status=${owned.job.status}).` };
    }
    if (!owned.job.awaitingCaptcha) {
        return { ok: false, status: 409, message: 'Job is not awaiting a CAPTCHA answer.' };
    }
    // Side-channel file only — never persist the answer in job JSON.
    writeCaptchaAnswer(jobId, answer);
    updateJob(jobId, {
        lastEvent: 'CAPTCHA answer submitted',
        lastEventAt: new Date().toISOString(),
    });
    return { ok: true, jobId };
}

export function resolveCaptchaImagePath(jobId: string, userId: string): { ok: true; filePath: string } | JobErr {
    const owned = getOwnedJob(jobId, userId);
    if (!owned.ok) return owned;
    const filePath = owned.job.captchaImagePath;
    if (!filePath) {
        return { ok: false, status: 404, message: 'CAPTCHA image not ready.' };
    }
    const resolved = path.resolve(filePath);
    // S15: never stream a path outside the jobs dir (symlink / poisoned captchaImagePath).
    if (!isPathInsideJobsDir(resolved, JOBS_DIR)) {
        return { ok: false, status: 404, message: 'CAPTCHA image not ready.' };
    }
    if (!fs.existsSync(resolved) || fs.statSync(resolved).size < 32) {
        return { ok: false, status: 404, message: 'CAPTCHA image not ready.' };
    }
    return { ok: true, filePath: resolved };
}
