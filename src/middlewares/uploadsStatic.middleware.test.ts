import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isAllowedUploadFileName } from './uploadsStatic.middleware.js';

describe('isAllowedUploadFileName', () => {
    it('accepts opaque UUID raster names', () => {
        assert.equal(isAllowedUploadFileName('a1b2c3d4-e5f6-7890-abcd-ef1234567890.jpg'), true);
        assert.equal(isAllowedUploadFileName('a1b2c3d4-e5f6-7890-abcd-ef1234567890.PNG'), true);
    });

    it('rejects path tricks and non-UUID names', () => {
        assert.equal(isAllowedUploadFileName('../secret.txt'), false);
        assert.equal(isAllowedUploadFileName('user-1.png'), false);
        assert.equal(isAllowedUploadFileName('a1b2c3d4-e5f6-7890-abcd-ef1234567890.svg'), false);
        assert.equal(isAllowedUploadFileName(''), false);
    });
});
