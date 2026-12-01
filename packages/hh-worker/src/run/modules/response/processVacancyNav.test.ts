import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isNavContextError } from './processVacancyNav.js';

describe('processVacancyNav helpers', () => {
    it('detects Magritte navigation context destruction', () => {
        assert.equal(
            isNavContextError(new Error('Execution context was destroyed, most likely because of a navigation.')),
            true,
        );
        assert.equal(isNavContextError(new Error('Cannot find context with specified id')), true);
        assert.equal(isNavContextError(new Error('Timeout waiting for selector')), false);
        assert.equal(isNavContextError('most likely because of a navigation'), true);
    });
});
