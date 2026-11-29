import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getOwnedJob, resolveCaptchaImagePath } from './hhJobService.js';

describe('HH jobId / captcha path gates', () => {
    it('getOwnedJob rejects non-UUID jobId with 400', () => {
        const result = getOwnedJob('../secret', 'user-1');
        assert.equal(result.ok, false);
        if (!result.ok) {
            assert.equal(result.status, 400);
            assert.match(result.message, /Invalid job id/i);
        }
    });

    it('resolveCaptchaImagePath rejects non-UUID before FS', () => {
        const result = resolveCaptchaImagePath('not-a-uuid', 'user-1');
        assert.equal(result.ok, false);
        if (!result.ok) assert.equal(result.status, 400);
    });
});
