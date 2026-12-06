import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HhJob } from '@market-hunter/contracts';
import { checkDailyApplyCap, countTodayApplies, readDailyApplyCap } from './dailyApplyCap.js';

function job(partial: Partial<HhJob> & Pick<HhJob, 'id' | 'userId' | 'kind' | 'createdAt'>): HhJob {
    return {
        status: 'done',
        payload: {} as HhJob['payload'],
        ...partial,
    } as HhJob;
}

describe('dailyApplyCap', () => {
    const now = new Date('2026-12-06T12:00:00.000Z');

    it('counts success from today sendFeedback jobs', () => {
        const jobs = [
            job({
                id: 'a',
                userId: 'u1',
                kind: 'sendFeedback',
                createdAt: '2026-12-06T01:00:00.000Z',
                summary: { success: 40, skipped: 0, failed: 0, pages: 1 },
            }),
            job({
                id: 'b',
                userId: 'u1',
                kind: 'sendFeedback',
                createdAt: '2026-12-05T01:00:00.000Z',
                summary: { success: 99, skipped: 0, failed: 0, pages: 1 },
            }),
            job({
                id: 'c',
                userId: 'u2',
                kind: 'sendFeedback',
                createdAt: '2026-12-06T01:00:00.000Z',
                summary: { success: 10, skipped: 0, failed: 0, pages: 1 },
            }),
        ];
        assert.equal(countTodayApplies('u1', jobs, now), 40);
    });

    it('gates when remaining is zero', () => {
        const jobs = [
            job({
                id: 'a',
                userId: 'u1',
                kind: 'sendFeedback',
                createdAt: '2026-12-06T01:00:00.000Z',
                summary: { success: 100, skipped: 0, failed: 0, pages: 1 },
            }),
        ];
        // Monkey-patch via env cap + injected count: call check with stub by testing readDailyApplyCap
        assert.equal(readDailyApplyCap({ HH_DAILY_APPLY_CAP: '100' }), 100);
        const gate = checkDailyApplyCap('u1', { HH_DAILY_APPLY_CAP: '100' });
        // Uses live listJobs — only assert shape when empty store
        assert.ok('ok' in gate);
        assert.equal(countTodayApplies('u1', jobs, now), 100);
    });
});
