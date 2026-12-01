import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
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
    TgSiteApplyJob,
    TgSiteApplyParams,
    VacancySource,
} from '@market-hunter/contracts';
import { isValidHhJobId } from './jobId.js';
import { afterJobPersisted } from './redisJobMirror.js';

const JOBS_DIR = process.env.HH_JOBS_DIR
    ? path.resolve(process.env.HH_JOBS_DIR)
    : path.resolve(process.cwd(), '.hh-jobs');

const READ_RETRIES = 8;
const READ_RETRY_MS = 25;

function ensureDir(): void {
    if (!fs.existsSync(JOBS_DIR)) {
        fs.mkdirSync(JOBS_DIR, { recursive: true });
    }
}

function requireJobId(id: string): string {
    if (!isValidHhJobId(id)) {
        throw new Error(`invalid job id: ${id}`);
    }
    return id;
}

function jobPath(id: string): string {
    return path.join(JOBS_DIR, `${requireJobId(id)}.json`);
}

/** Side-channel so CAPTCHA answers are not lost in concurrent JSON RMW races. */
export function captchaAnswerPath(id: string): string {
    return path.join(JOBS_DIR, `${requireJobId(id)}.captcha-answer`);
}

export function writeCaptchaAnswer(id: string, answer: string): void {
    ensureDir();
    const p = captchaAnswerPath(id);
    const tmp = `${p}.${process.pid}.${randomUUID()}.tmp`;
    fs.writeFileSync(tmp, answer, 'utf8');
    try {
        fs.renameSync(tmp, p);
    } catch {
        try {
            fs.unlinkSync(p);
        } catch {
            /* missing is fine */
        }
        fs.renameSync(tmp, p);
    }
}

/** Read+delete pending answer, or null. */
export function takeCaptchaAnswer(id: string): string | null {
    const p = captchaAnswerPath(id);
    if (!fs.existsSync(p)) return null;
    try {
        const answer = fs.readFileSync(p, 'utf8').trim();
        fs.unlinkSync(p);
        return answer || null;
    } catch {
        return null;
    }
}

function sleepSync(ms: number): void {
    const end = Date.now() + ms;
    while (Date.now() < end) {
        /* busy-wait — short retry only; store stays sync for existing callers */
    }
}

function parseJobJson(raw: string): HhJob {
    return JSON.parse(raw) as HhJob;
}

/** Strip HH password from job payload before disk write (S2). Worker loads via credentialsRepo. */
export function redactJobForDisk(job: HhJob): HhJob {
    if (
        job.kind === 'tgIngest' ||
        job.kind === 'tgSiteApply' ||
        job.kind === 'sjSerp' ||
        job.kind === 'sjApply' ||
        job.kind === 'avitoSerp' ||
        job.kind === 'avitoApply' ||
        job.kind === 'jsjobSerp' ||
        job.kind === 'jsjobApply' ||
        job.kind === 'sjFeedbackRefresh' ||
        job.kind === 'avitoFeedbackRefresh' ||
        job.kind === 'jsjobFeedbackRefresh' ||
        !job.payload ||
        typeof job.payload !== 'object'
    ) {
        return job;
    }
    const payload = { ...job.payload, password: '' };
    return { ...job, payload } as HhJob;
}

/** Write via temp + replace so concurrent readers never see a torn JSON file. */
export function writeJob(job: HhJob): void {
    ensureDir();
    const safe = redactJobForDisk(job);
    const p = jobPath(safe.id);
    const tmp = `${p}.${process.pid}.${randomUUID()}.tmp`;
    const data = JSON.stringify(safe, null, 2);
    fs.writeFileSync(tmp, data, 'utf8');
    try {
        // POSIX: rename over existing is atomic. Windows: rename fails if dest exists.
        fs.renameSync(tmp, p);
    } catch {
        try {
            fs.unlinkSync(p);
        } catch {
            /* missing is fine */
        }
        fs.renameSync(tmp, p);
    }
    // S5b: optional Redis mirror + Bull publish (file remains claim/read SoT).
    afterJobPersisted(safe);
}

export function readJob(id: string): HhJob | null {
    if (!isValidHhJobId(id)) return null;
    const p = jobPath(id);
    for (let attempt = 0; attempt < READ_RETRIES; attempt++) {
        if (!fs.existsSync(p)) return null;
        try {
            const raw = fs.readFileSync(p, 'utf8');
            if (!raw.trim()) {
                sleepSync(READ_RETRY_MS);
                continue;
            }
            return parseJobJson(raw);
        } catch (err) {
            const last = attempt === READ_RETRIES - 1;
            if (last) {
                console.error(`readJob(${id}): corrupt/partial JSON after ${READ_RETRIES} tries`, err);
                return null;
            }
            sleepSync(READ_RETRY_MS);
        }
    }
    return null;
}

export function updateJob(id: string, patch: Partial<HhJob>): HhJob {
    const cur = readJob(id);
    if (!cur) throw new Error(`job not found: ${id}`);
    const next = { ...cur, ...patch } as HhJob;
    writeJob(next);
    return next;
}

/** Transition queued → running; returns null if missing, cancelled, or already claimed. */
export function claimQueuedJob(id: string): HhJob | null {
    const cur = readJob(id);
    if (!cur || cur.status !== 'queued') {
        return null;
    }
    return updateJob(id, {
        status: 'running',
        startedAt: new Date().toISOString(),
    } as Partial<HhJob>);
}

export function enqueueSendFeedback(payload: SendFeedbackParams, opts?: { source?: VacancySource }): SendFeedbackJob {
    const job: SendFeedbackJob = {
        id: randomUUID(),
        kind: 'sendFeedback',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
        source: opts?.source,
    };
    writeJob(job);
    return job;
}

export function enqueueGetFeedback(payload: GetFeedbackParams): GetFeedbackJob {
    const job: GetFeedbackJob = {
        id: randomUUID(),
        kind: 'getFeedback',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueSyncResume(payload: SyncResumeParams): SyncResumeJob {
    const job: SyncResumeJob = {
        id: randomUUID(),
        kind: 'syncResume',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueTgIngest(payload: TgIngestParams): TgIngestJob {
    const job: TgIngestJob = {
        id: randomUUID(),
        kind: 'tgIngest',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
        source: 'telegram',
    };
    writeJob(job);
    return job;
}

export function enqueueTgSiteApply(payload: TgSiteApplyParams): TgSiteApplyJob {
    const job: TgSiteApplyJob = {
        id: randomUUID(),
        kind: 'tgSiteApply',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
        source: 'telegram',
    };
    writeJob(job);
    return job;
}

export {
    enqueueSjSerp,
    enqueueSjApply,
    enqueueAvitoSerp,
    enqueueAvitoApply,
    enqueueJsJobSerp,
    enqueueJsJobApply,
} from './storeBoardJobs.js';
export {
    enqueueSjFeedbackRefresh,
    enqueueAvitoFeedbackRefresh,
    enqueueJsJobFeedbackRefresh,
} from './storeBoardFeedback.js';

/** All jobs currently on disk (queued/running/terminal). */
export function listJobs(): HhJob[] {
    ensureDir();
    return fs
        .readdirSync(JOBS_DIR)
        .filter((name) => name.endsWith('.json'))
        .map((name) => {
            const id = name.replace(/\.json$/, '');
            if (!isValidHhJobId(id)) return null;
            return readJob(id);
        })
        .filter((job): job is HhJob => job !== null);
}

export { JOBS_DIR };
