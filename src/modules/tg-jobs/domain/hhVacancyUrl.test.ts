import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isHhVacancyUrl, normalizeHhVacancyUrl } from './hhVacancyUrl.js';

describe('hhVacancyUrl', () => {
    it('accepts hh.ru vacancy links', () => {
        assert.equal(isHhVacancyUrl('https://hh.ru/vacancy/12345678?from=share'), true);
        assert.equal(
            normalizeHhVacancyUrl('https://hh.ru/vacancy/12345678?from=share'),
            'https://hh.ru/vacancy/12345678',
        );
    });

    it('rejects non-HH urls', () => {
        assert.equal(isHhVacancyUrl('https://t.me/jobs'), false);
        assert.equal(isHhVacancyUrl(''), false);
    });
});
