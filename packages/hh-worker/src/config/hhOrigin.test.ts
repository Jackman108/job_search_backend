import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getHhOrigin, hhLoginUrl, hhNegotiationsUrls, hhResumesUrl } from './hhOrigin.js';

describe('hhOrigin', () => {
    it('defaults to hh.ru', () => {
        assert.equal(getHhOrigin({}), 'https://hh.ru');
        assert.equal(hhLoginUrl({}), 'https://hh.ru/account/login');
    });

    it('honours HH_ORIGIN for rabota.by', () => {
        const env = { HH_ORIGIN: 'https://rabota.by/' };
        assert.equal(getHhOrigin(env), 'https://rabota.by');
        assert.equal(hhResumesUrl(env), 'https://rabota.by/applicant/resumes');
        assert.ok(hhNegotiationsUrls(env)[0].startsWith('https://rabota.by/'));
    });
});
