import type { HhJob } from '@market-hunter/contracts';
import { Queue } from 'bullmq';
import Redis from 'ioredis';

const JOB_KEY = (id: string) => `mh:hh:job:${id}`;
const JOB_SET = 'mh:hh:jobs';
const QUEUE_NAME = 'mh-hh-jobs';

let redis: Redis | null | undefined;
let queue: Queue | null | undefined;

export function isRedisJobStoreEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
    return (env.HH_JOB_STORE || 'file').trim().toLowerCase() === 'redis';
}

export function redisJobUrl(env: NodeJS.ProcessEnv = process.env): string {
    return (env.HH_JOB_REDIS_URL || env.REDIS_URL || 'redis://127.0.0.1:6379').trim();
}

function getRedis(): Redis | null {
    if (!isRedisJobStoreEnabled()) return null;
    if (redis === undefined) {
        try {
            redis = new Redis(redisJobUrl(), {
                maxRetriesPerRequest: 1,
                enableReadyCheck: true,
                lazyConnect: false,
            });
            redis.on('error', (err) => {
                console.warn('[hh-job-redis]', err.message);
            });
        } catch (err) {
            console.warn('[hh-job-redis] init failed', err instanceof Error ? err.message : err);
            redis = null;
        }
    }
    return redis;
}

function getQueue(): Queue | null {
    if (!isRedisJobStoreEnabled()) return null;
    if (queue === undefined) {
        try {
            queue = new Queue(QUEUE_NAME, { connection: { url: redisJobUrl() } });
        } catch (err) {
            console.warn('[hh-job-bull] init failed', err instanceof Error ? err.message : err);
            queue = null;
        }
    }
    return queue;
}

function jobTtlSeconds(env: NodeJS.ProcessEnv = process.env): number {
    const days = Number(env.HH_JOB_TTL_DAYS);
    const n = Number.isFinite(days) && days > 0 ? days : 14;
    return Math.floor(n * 24 * 60 * 60);
}

/** Persist job JSON + id set in Redis (fire-and-forget; file store remains claim SoT). */
export function mirrorJobToRedis(job: HhJob): void {
    const client = getRedis();
    if (!client) return;
    const payload = JSON.stringify(job);
    const ttl = jobTtlSeconds();
    void client
        .multi()
        .set(JOB_KEY(job.id), payload, 'EX', ttl)
        .sadd(JOB_SET, job.id)
        .exec()
        .catch((err) => console.warn('[hh-job-redis] mirror', err instanceof Error ? err.message : err));
}

/** Publish queued job id for future hh-service consumers (S5c). */
export function publishQueuedJobToBull(job: HhJob): void {
    if (job.status !== 'queued') return;
    const q = getQueue();
    if (!q) return;
    void q
        .add(
            'process',
            { jobId: job.id, kind: job.kind },
            {
                jobId: job.id,
                removeOnComplete: 100,
                removeOnFail: 50,
            },
        )
        .catch((err) => console.warn('[hh-job-bull] add', err instanceof Error ? err.message : err));
}

export function afterJobPersisted(job: HhJob): void {
    if (!isRedisJobStoreEnabled()) return;
    mirrorJobToRedis(job);
    publishQueuedJobToBull(job);
}

/** Test helper — reset lazy clients. */
export function __resetRedisJobMirrorForTests(): void {
    if (redis) {
        void redis.quit().catch(() => undefined);
    }
    if (queue) {
        void queue.close().catch(() => undefined);
    }
    redis = undefined;
    queue = undefined;
}

export const redisJobKeys = { JOB_KEY, JOB_SET, QUEUE_NAME };
