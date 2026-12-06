import type { HhJob } from '@market-hunter/contracts';
import { listJobs } from '../infrastructure/worker/jobStore.js';

const DEFAULT_DAILY_CAP = 100;

function dayKey(iso: string, now = new Date()): boolean {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return false;
    return (
        d.getUTCFullYear() === now.getUTCFullYear() &&
        d.getUTCMonth() === now.getUTCMonth() &&
        d.getUTCDate() === now.getUTCDate()
    );
}

/** Successful applies recorded on today's sendFeedback jobs (UTC day). */
export function countTodayApplies(userId: string, jobs: HhJob[] = listJobs(), now = new Date()): number {
    let total = 0;
    for (const job of jobs) {
        if (job.userId !== userId || job.kind !== 'sendFeedback') continue;
        if (!job.createdAt || !dayKey(job.createdAt, now)) continue;
        const ok = job.summary && typeof job.summary.success === 'number' ? job.summary.success : 0;
        total += Math.max(0, ok);
    }
    return total;
}

export function readDailyApplyCap(env: NodeJS.ProcessEnv = process.env): number {
    const raw = Number(env.HH_DAILY_APPLY_CAP);
    if (Number.isFinite(raw) && raw > 0) return Math.floor(raw);
    return DEFAULT_DAILY_CAP;
}

export type DailyCapGate =
    | { ok: true; used: number; cap: number; remaining: number }
    | { ok: false; used: number; cap: number; message: string };

/** Gate enqueue when today's successful applies already hit the daily cap. */
export function checkDailyApplyCap(userId: string, env: NodeJS.ProcessEnv = process.env): DailyCapGate {
    const cap = readDailyApplyCap(env);
    const used = countTodayApplies(userId);
    const remaining = Math.max(0, cap - used);
    if (remaining <= 0) {
        return {
            ok: false,
            used,
            cap,
            message: `Daily apply cap reached (${used}/${cap}). Try again tomorrow.`,
        };
    }
    return { ok: true, used, cap, remaining };
}
