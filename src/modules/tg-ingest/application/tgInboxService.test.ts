import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { tgIngestConfig } from '../module.config.js';

describe('tgIngestConfig limits', () => {
    it('keeps sensible defaults', () => {
        assert.ok(tgIngestConfig.defaultListLimit > 0);
        assert.ok(tgIngestConfig.maxListLimit >= tgIngestConfig.defaultListLimit);
    });
});
