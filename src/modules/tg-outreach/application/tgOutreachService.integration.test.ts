import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildOutreachDraftText } from '../domain/draftText.js';
import { assertCanApprove, assertCanSend, normalizeOutreachEmail, resolveSendOutcome } from '../domain/outreachFlow.js';
import type { TgOutreachDraft, TgOutreachStatus } from '../domain/types.js';

/** In-memory stand-in for tg_message + tg_outreach (integration without Postgres). */
function createMemoryOutreach() {
    const messages = [
        {
            id: '11',
            title: 'Frontend',
            company: 'Acme',
            contact_email: 'Hire@Acme.dev',
            channel_username: 'jsjobru',
        },
        {
            id: '12',
            title: 'No mail',
            company: 'X',
            contact_email: '',
            channel_username: 'ch',
        },
    ];
    const drafts = new Map<string, TgOutreachDraft>();
    let seq = 1;

    return {
        createDrafts(userId: string, messageIds?: string[]) {
            const pool = messageIds?.length ? messages.filter((m) => messageIds.includes(m.id)) : messages;
            const created: TgOutreachDraft[] = [];
            let skipped = 0;
            for (const m of pool) {
                const toEmail = normalizeOutreachEmail(m.contact_email || '');
                if (!toEmail) {
                    skipped += 1;
                    continue;
                }
                const key = `${userId}:${m.id}:${toEmail}`;
                if ([...drafts.values()].some((d) => `${d.userId}:${d.tgMessageId}:${d.toEmail}` === key)) {
                    skipped += 1;
                    continue;
                }
                const { subject, body } = buildOutreachDraftText({
                    title: m.title,
                    company: m.company,
                    channelUsername: m.channel_username,
                });
                const id = String(seq++);
                const now = new Date().toISOString();
                const row: TgOutreachDraft = {
                    id,
                    userId,
                    tgMessageId: m.id,
                    toEmail,
                    subject,
                    body,
                    status: 'draft',
                    sendMode: null,
                    error: null,
                    createdAt: now,
                    updatedAt: now,
                    sentAt: null,
                    title: m.title,
                    company: m.company,
                    channelUsername: m.channel_username,
                };
                drafts.set(id, row);
                created.push(row);
            }
            return { created, skipped };
        },
        approve(userId: string, id: string) {
            const d = drafts.get(id);
            if (!d || d.userId !== userId) return { ok: false as const, status: 404 as const };
            const gate = assertCanApprove(d.status);
            if (!gate.ok) return { ok: false as const, status: 409 as const, code: gate.code };
            const next = { ...d, status: 'approved' as TgOutreachStatus, updatedAt: new Date().toISOString() };
            drafts.set(id, next);
            return { ok: true as const, draft: next };
        },
        send(userId: string, id: string, mode: 'log' | 'mailto' | 'smtp', smtpConfigured = false) {
            const d = drafts.get(id);
            if (!d || d.userId !== userId) return { ok: false as const, status: 404 as const };
            const gate = assertCanSend(d.status);
            if (!gate.ok) return { ok: false as const, status: 409 as const, code: gate.code };
            const outcome = resolveSendOutcome(mode, d);
            if (outcome.mode === 'smtp' && !smtpConfigured) {
                return { ok: false as const, status: 400 as const, code: 'SMTP_NOT_CONFIGURED' as const };
            }
            const next: TgOutreachDraft = {
                ...d,
                status: 'sent',
                sendMode: outcome.mode,
                sentAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            drafts.set(id, next);
            return {
                ok: true as const,
                draft: next,
                mailtoUrl: outcome.mode === 'mailto' ? outcome.mailtoUrl : undefined,
                mode: outcome.mode,
            };
        },
        list(userId: string) {
            return [...drafts.values()].filter((d) => d.userId === userId);
        },
    };
}

describe('tgOutreach integration (memory)', () => {
    it('runs create → approve → send(log) happy path', () => {
        const api = createMemoryOutreach();
        const { created, skipped } = api.createDrafts('user-1');
        assert.equal(created.length, 1);
        assert.ok(skipped >= 1);
        assert.equal(created[0].toEmail, 'hire@acme.dev');
        assert.match(created[0].subject, /Acme/);

        const beforeSend = api.send('user-1', created[0].id, 'log');
        assert.equal(beforeSend.ok, false);
        if (!beforeSend.ok) assert.equal(beforeSend.code, 'NEED_APPROVE');

        const approved = api.approve('user-1', created[0].id);
        assert.equal(approved.ok, true);

        const sent = api.send('user-1', created[0].id, 'log');
        assert.equal(sent.ok, true);
        if (sent.ok) {
            assert.equal(sent.draft.status, 'sent');
            assert.equal(sent.mode, 'log');
        }
        assert.equal(api.list('user-1')[0].status, 'sent');
    });

    it('returns mailto URL; smtp needs config then can send', () => {
        const api = createMemoryOutreach();
        const { created } = api.createDrafts('user-2', ['11']);
        api.approve('user-2', created[0].id);
        const mail = api.send('user-2', created[0].id, 'mailto');
        assert.equal(mail.ok, true);
        if (mail.ok) assert.match(mail.mailtoUrl || '', /^mailto:/);

        const again = createMemoryOutreach();
        const smtpPath = again.createDrafts('u', ['11']);
        again.approve('u', smtpPath.created[0].id);
        const missing = again.send('u', smtpPath.created[0].id, 'smtp', false);
        assert.equal(missing.ok, false);
        if (!missing.ok) assert.equal(missing.code, 'SMTP_NOT_CONFIGURED');
        const okSmtp = again.send('u', smtpPath.created[0].id, 'smtp', true);
        assert.equal(okSmtp.ok, true);
        if (okSmtp.ok) assert.equal(okSmtp.mode, 'smtp');
    });
});
