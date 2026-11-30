import { buildOutreachDraftText } from '../domain/draftText.js';
import type { TgOutreachDraft, TgOutreachStatus } from '../domain/types.js';
import { resolveSendMode, tgOutreachConfig } from '../module.config.js';
import {
    findMessagesWithEmail,
    getOutreachDraft,
    insertOutreachDraft,
    listOutreachDrafts,
    updateOutreachStatus,
} from '../infra/tgOutreachRepo.js';

export type OutreachErr = { ok: false; status: 400 | 404 | 409; message: string; code?: string };
export type OutreachOk<T> = { ok: true } & T;

function normalizeEmail(raw: string): string | null {
    const e = raw.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return null;
    return e;
}

export async function listDrafts(
    userId: string,
    opts?: { status?: string; limit?: number },
): Promise<TgOutreachDraft[]> {
    const limit = Math.min(
        Math.max(1, opts?.limit ?? tgOutreachConfig.defaultListLimit),
        tgOutreachConfig.maxListLimit,
    );
    const status = opts?.status as TgOutreachStatus | undefined;
    const allowed: TgOutreachStatus[] = ['draft', 'approved', 'sent', 'failed', 'cancelled'];
    return listOutreachDrafts(userId, {
        limit,
        status: status && allowed.includes(status) ? status : undefined,
    });
}

export async function createDrafts(
    userId: string,
    body: { messageIds?: Array<string | number>; limit?: number },
): Promise<OutreachOk<{ created: TgOutreachDraft[]; skipped: number }> | OutreachErr> {
    const ids = Array.isArray(body.messageIds)
        ? body.messageIds.map((x) => String(x).trim()).filter(Boolean)
        : undefined;
    if (ids && ids.length === 0) {
        return { ok: false, status: 400, message: 'messageIds is empty.', code: 'EMPTY_IDS' };
    }
    const limit = Math.min(Math.max(1, body.limit ?? tgOutreachConfig.maxDraftBatch), tgOutreachConfig.maxDraftBatch);
    const msgs = await findMessagesWithEmail(ids, limit);
    if (ids?.length && msgs.length === 0) {
        return { ok: false, status: 400, message: 'No messages with contact_email for given ids.', code: 'NO_EMAIL' };
    }
    const created: TgOutreachDraft[] = [];
    let skipped = 0;
    for (const m of msgs) {
        const toEmail = normalizeEmail(m.contact_email);
        if (!toEmail) {
            skipped += 1;
            continue;
        }
        const { subject, body: text } = buildOutreachDraftText({
            title: m.title,
            company: m.company,
            channelUsername: m.channel_username,
        });
        const row = await insertOutreachDraft({
            userId,
            tgMessageId: m.id,
            toEmail,
            subject,
            body: text,
        });
        if (row) created.push(row);
        else skipped += 1;
    }
    return { ok: true, created, skipped };
}

export async function approveDraft(
    userId: string,
    id: string,
): Promise<OutreachOk<{ draft: TgOutreachDraft }> | OutreachErr> {
    const draft = await getOutreachDraft(userId, id);
    if (!draft) return { ok: false, status: 404, message: 'Draft not found.' };
    if (draft.status !== 'draft') {
        return { ok: false, status: 409, message: `Expected draft, got ${draft.status}.`, code: 'BAD_STATUS' };
    }
    const updated = await updateOutreachStatus(userId, id, { status: 'approved' });
    if (!updated) return { ok: false, status: 404, message: 'Draft not found.' };
    return { ok: true, draft: updated };
}

export async function sendDraft(
    userId: string,
    id: string,
): Promise<OutreachOk<{ draft: TgOutreachDraft; mailtoUrl?: string; mode: string }> | OutreachErr> {
    const draft = await getOutreachDraft(userId, id);
    if (!draft) return { ok: false, status: 404, message: 'Draft not found.' };
    if (draft.status !== 'approved') {
        return {
            ok: false,
            status: 409,
            message: 'Approve draft before send.',
            code: 'NEED_APPROVE',
        };
    }
    const mode = resolveSendMode();
    if (mode === 'smtp') {
        return {
            ok: false,
            status: 400,
            message: 'SMTP send not configured yet (phase 1: log|mailto).',
            code: 'SMTP_LATER',
        };
    }
    const mailtoUrl =
        mode === 'mailto'
            ? `mailto:${encodeURIComponent(draft.toEmail)}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body)}`
            : undefined;
    const updated = await updateOutreachStatus(userId, id, {
        status: 'sent',
        sendMode: mode,
        error: null,
        sentAt: new Date(),
    });
    if (!updated) return { ok: false, status: 404, message: 'Draft not found.' };
    return { ok: true, draft: updated, mailtoUrl, mode };
}
