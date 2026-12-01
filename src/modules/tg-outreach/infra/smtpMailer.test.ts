import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readSmtpConfig } from './smtpMailer.js';

describe('readSmtpConfig', () => {
    it('returns null when incomplete', () => {
        assert.equal(readSmtpConfig({}), null);
        assert.equal(readSmtpConfig({ SMTP_HOST: 'smtp.example' }), null);
    });

    it('parses host/user/pass/from and defaults', () => {
        const cfg = readSmtpConfig({
            SMTP_HOST: 'smtp.example',
            SMTP_USER: 'u@example.com',
            SMTP_PASS: 'secret',
            SMTP_PORT: '465',
        });
        assert.ok(cfg);
        assert.equal(cfg!.host, 'smtp.example');
        assert.equal(cfg!.from, 'u@example.com');
        assert.equal(cfg!.port, 465);
        assert.equal(cfg!.secure, true);
    });
});
