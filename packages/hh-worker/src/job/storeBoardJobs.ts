import { randomUUID } from 'crypto';
import type {
    AvitoApplyJob,
    AvitoApplyParams,
    AvitoSerpJob,
    AvitoSerpParams,
    JsJobApplyJob,
    JsJobApplyParams,
    JsJobSerpJob,
    JsJobSerpParams,
    SjApplyJob,
    SjApplyParams,
    SjSerpJob,
    SjSerpParams,
} from '@market-hunter/contracts';
import { writeJob } from './store.js';

export function enqueueSjSerp(payload: SjSerpParams): SjSerpJob {
    const job: SjSerpJob = {
        id: randomUUID(),
        kind: 'sjSerp',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueSjApply(payload: SjApplyParams): SjApplyJob {
    const job: SjApplyJob = {
        id: randomUUID(),
        kind: 'sjApply',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueAvitoSerp(payload: AvitoSerpParams): AvitoSerpJob {
    const job: AvitoSerpJob = {
        id: randomUUID(),
        kind: 'avitoSerp',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueAvitoApply(payload: AvitoApplyParams): AvitoApplyJob {
    const job: AvitoApplyJob = {
        id: randomUUID(),
        kind: 'avitoApply',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueJsJobSerp(payload: JsJobSerpParams): JsJobSerpJob {
    const job: JsJobSerpJob = {
        id: randomUUID(),
        kind: 'jsjobSerp',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueJsJobApply(payload: JsJobApplyParams): JsJobApplyJob {
    const job: JsJobApplyJob = {
        id: randomUUID(),
        kind: 'jsjobApply',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}
