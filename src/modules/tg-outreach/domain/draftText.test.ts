import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildOutreachDraftText } from './draftText.js';

describe('buildOutreachDraftText', () => {
    it('uses company and title in subject', () => {
        const d = buildOutreachDraftText({ company: 'Acme', title: 'Frontend', channelUsername: 'jsjobru' });
        assert.match(d.subject, /Acme/);
        assert.match(d.subject, /Frontend/);
        assert.match(d.body, /@jsjobru/);
    });

    it('falls back when empty', () => {
        const d = buildOutreachDraftText({});
        assert.match(d.subject, /вакансии из Telegram/);
        assert.ok(d.body.includes('Здравствуйте'));
    });
});
