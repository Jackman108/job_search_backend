import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    assertCanApprove,
    assertCanSend,
    buildMailtoUrl,
    normalizeOutreachEmail,
    resolveSendOutcome,
} from './outreachFlow.js';

describe('outreachFlow', () => {
    it('normalizes and rejects emails', () => {
        assert.equal(normalizeOutreachEmail('  A@B.C  '), 'a@b.c');
        assert.equal(normalizeOutreachEmail('not-an-email'), null);
    });

    it('gates approve/send status', () => {
        assert.equal(assertCanApprove('draft').ok, true);
        assert.equal(assertCanApprove('approved').ok, false);
        assert.equal(assertCanSend('approved').ok, true);
        assert.equal(assertCanSend('draft').ok, false);
    });

    it('routes log/mailto/smtp outcomes', () => {
        const url = buildMailtoUrl({ toEmail: 'a@b.c', subject: 'Hi', body: 'Body' });
        assert.match(url, /^mailto:/);
        assert.equal(resolveSendOutcome('smtp', { toEmail: 'a@b.c', subject: 's', body: 'b' }).mode, 'smtp');
        assert.equal(resolveSendOutcome('log', { toEmail: 'a@b.c', subject: 's', body: 'b' }).mode, 'log');
        const mail = resolveSendOutcome('mailto', { toEmail: 'a@b.c', subject: 's', body: 'b' });
        assert.equal(mail.mode, 'mailto');
        if (mail.mode === 'mailto') assert.ok(mail.mailtoUrl);
    });
});
