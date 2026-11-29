import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isValidHhJobId } from './jobId.js';

describe('isValidHhJobId', () => {
    it('accepts UUID', () => {
        assert.equal(isValidHhJobId('a1b2c3d4-e5f6-4780-9abc-def012345678'), true);
    });

    it('rejects path tricks and empty', () => {
        assert.equal(isValidHhJobId('../secret'), false);
        assert.equal(isValidHhJobId('a1b2c3d4-e5f6-4780-9abc-def012345678.json'), false);
        assert.equal(isValidHhJobId(''), false);
        assert.equal(isValidHhJobId(undefined), false);
    });
});
