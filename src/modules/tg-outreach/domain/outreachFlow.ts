import type { TgOutreachSendMode, TgOutreachStatus } from './types.js';

export function normalizeOutreachEmail(raw: string): string | null {
    const e = raw.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return null;
    return e;
}

export function assertCanApprove(
    status: TgOutreachStatus,
): { ok: true } | { ok: false; code: 'BAD_STATUS'; message: string } {
    if (status !== 'draft') {
        return { ok: false, code: 'BAD_STATUS', message: `Expected draft, got ${status}.` };
    }
    return { ok: true };
}

export function assertCanSend(
    status: TgOutreachStatus,
): { ok: true } | { ok: false; code: 'NEED_APPROVE'; message: string } {
    if (status !== 'approved') {
        return { ok: false, code: 'NEED_APPROVE', message: 'Approve draft before send.' };
    }
    return { ok: true };
}

export function buildMailtoUrl(input: { toEmail: string; subject: string; body: string }): string {
    return `mailto:${encodeURIComponent(input.toEmail)}?subject=${encodeURIComponent(input.subject)}&body=${encodeURIComponent(input.body)}`;
}

export type SendOutcome =
    { ok: true; mode: 'log' } | { ok: true; mode: 'mailto'; mailtoUrl: string } | { ok: true; mode: 'smtp' };

/** Pure mode routing — SMTP transport is applied by the service/mailer. */
export function resolveSendOutcome(
    mode: TgOutreachSendMode,
    draft: { toEmail: string; subject: string; body: string },
): SendOutcome {
    if (mode === 'smtp') return { ok: true, mode: 'smtp' };
    if (mode === 'mailto') return { ok: true, mode: 'mailto', mailtoUrl: buildMailtoUrl(draft) };
    return { ok: true, mode: 'log' };
}
