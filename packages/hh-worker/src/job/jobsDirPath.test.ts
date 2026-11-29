import assert from 'node:assert/strict';
import path from 'path';
import { describe, it } from 'node:test';
import { isPathInsideJobsDir } from './jobsDirPath.js';

describe('isPathInsideJobsDir', () => {
    const root = path.resolve('/tmp/hh-jobs-test');

    it('allows files under jobs dir', () => {
        assert.equal(isPathInsideJobsDir(path.join(root, 'a-captcha.png'), root), true);
    });

    it('rejects escape via ..', () => {
        assert.equal(isPathInsideJobsDir(path.join(root, '..', 'etc', 'passwd'), root), false);
    });
});
