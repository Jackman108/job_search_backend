import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractUrls, normalizeTgText, pickHhVacancyUrl } from './normalize.js';

describe('normalizeTgText', () => {
    it('extracts HH vacancy URL and title', () => {
        const n = normalizeTgText('Acme — Backend engineer\nhttps://hh.ru/vacancy/12345678?from=share\nmore text');
        assert.equal(n.company, 'Acme');
        assert.equal(n.title, 'Backend engineer');
        assert.equal(n.hhVacancyUrl, 'https://hh.ru/vacancy/12345678?from=share');
        assert.equal(n.targetSite, 'hh');
        assert.ok(n.primaryUrl?.includes('hh.ru/vacancy/12345678'));
        assert.ok(n.urls.length >= 1);
    });

    it('handles empty text', () => {
        const n = normalizeTgText('');
        assert.equal(n.title, null);
        assert.equal(n.hhVacancyUrl, null);
        assert.equal(n.targetSite, null);
        assert.deepEqual(n.urls, []);
    });

    it('keeps TG-only row without inventing other board sites', () => {
        const n = normalizeTgText('Acme — Senior JavaScript Developer\nhr@acme.ru');
        assert.equal(n.targetSite, null);
        assert.equal(n.contactEmail, 'hr@acme.ru');
        assert.equal(n.primaryUrl, null);
    });
});

describe('extractUrls / pickHhVacancyUrl', () => {
    it('dedupes and strips trailing punctuation', () => {
        const urls = extractUrls('see https://example.com/a, and https://example.com/a.');
        assert.deepEqual(urls, ['https://example.com/a']);
    });

    it('picks first hh.ru vacancy', () => {
        assert.equal(pickHhVacancyUrl(['https://t.me/x', 'https://hh.ru/vacancy/99']), 'https://hh.ru/vacancy/99');
    });
});
