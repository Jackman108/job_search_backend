import { randomUUID } from 'crypto';
import type {
    AvitoFeedbackRefreshJob,
    BoardFeedbackRefreshParams,
    JsJobFeedbackRefreshJob,
    SjFeedbackRefreshJob,
} from '@market-hunter/contracts';
import { writeJob } from './store.js';

export function enqueueSjFeedbackRefresh(payload: BoardFeedbackRefreshParams): SjFeedbackRefreshJob {
    const job: SjFeedbackRefreshJob = {
        id: randomUUID(),
        kind: 'sjFeedbackRefresh',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueAvitoFeedbackRefresh(payload: BoardFeedbackRefreshParams): AvitoFeedbackRefreshJob {
    const job: AvitoFeedbackRefreshJob = {
        id: randomUUID(),
        kind: 'avitoFeedbackRefresh',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}

export function enqueueJsJobFeedbackRefresh(payload: BoardFeedbackRefreshParams): JsJobFeedbackRefreshJob {
    const job: JsJobFeedbackRefreshJob = {
        id: randomUUID(),
        kind: 'jsjobFeedbackRefresh',
        status: 'queued',
        createdAt: new Date().toISOString(),
        userId: payload.userId,
        payload,
    };
    writeJob(job);
    return job;
}
