import { executeQuery } from '../../../utils/queryHelpers.js';
import type { TgOutreachDraft, TgOutreachSendMode, TgOutreachStatus } from '../domain/types.js';

type DbRow = {
    id: string;
    user_id: string;
    tg_message_id: string;
    to_email: string;
    subject: string;
    body: string;
    status: TgOutreachStatus;
    send_mode: TgOutreachSendMode | null;
    error: string | null;
    created_at: Date | string;
    updated_at: Date | string;
    sent_at: Date | string | null;
    title: string | null;
    company: string | null;
    channel_username: string | null;
};

function iso(v: Date | string | null | undefined): string | null {
    if (v == null) return null;
    return v instanceof Date ? v.toISOString() : String(v);
}

function mapRow(r: DbRow): TgOutreachDraft {
    return {
        id: String(r.id),
        userId: String(r.user_id),
        tgMessageId: String(r.tg_message_id),
        toEmail: r.to_email,
        subject: r.subject,
        body: r.body,
        status: r.status,
        sendMode: r.send_mode,
        error: r.error,
        createdAt: iso(r.created_at) || new Date(0).toISOString(),
        updatedAt: iso(r.updated_at) || new Date(0).toISOString(),
        sentAt: iso(r.sent_at),
        title: r.title,
        company: r.company,
        channelUsername: r.channel_username,
    };
}

const SELECT = `SELECT o.id::text AS id,
            o.user_id::text AS user_id,
            o.tg_message_id::text AS tg_message_id,
            o.to_email,
            o.subject,
            o.body,
            o.status,
            o.send_mode,
            o.error,
            o.created_at,
            o.updated_at,
            o.sent_at,
            m.title,
            m.company,
            s.channel_username
     FROM tg_outreach o
     JOIN tg_message m ON m.id = o.tg_message_id
     JOIN tg_source s ON s.id = m.source_id`;

export async function listOutreachDrafts(
    userId: string,
    opts: { status?: TgOutreachStatus; limit: number },
): Promise<TgOutreachDraft[]> {
    const params: unknown[] = [userId, opts.limit];
    let statusClause = '';
    if (opts.status) {
        params.push(opts.status);
        statusClause = ` AND o.status = $3`;
    }
    const rows = await executeQuery<DbRow>(
        `${SELECT}
         WHERE o.user_id = $1${statusClause}
         ORDER BY o.updated_at DESC
         LIMIT $2`,
        params,
    );
    return rows.map(mapRow);
}

export async function getOutreachDraft(userId: string, id: string): Promise<TgOutreachDraft | null> {
    const rows = await executeQuery<DbRow>(`${SELECT} WHERE o.user_id = $1 AND o.id = $2 LIMIT 1`, [userId, id]);
    return rows[0] ? mapRow(rows[0]) : null;
}

export type MsgForDraft = {
    id: string;
    title: string | null;
    company: string | null;
    contact_email: string;
    channel_username: string | null;
};

export async function findMessagesWithEmail(messageIds?: string[], limit = 50): Promise<MsgForDraft[]> {
    if (messageIds?.length) {
        return executeQuery<MsgForDraft>(
            `SELECT m.id::text AS id, m.title, m.company, m.contact_email, s.channel_username
             FROM tg_message m
             JOIN tg_source s ON s.id = m.source_id
             WHERE m.id = ANY($1::bigint[])
               AND m.contact_email IS NOT NULL
               AND btrim(m.contact_email) <> ''`,
            [messageIds],
        );
    }
    return executeQuery<MsgForDraft>(
        `SELECT m.id::text AS id, m.title, m.company, m.contact_email, s.channel_username
         FROM tg_message m
         JOIN tg_source s ON s.id = m.source_id
         WHERE m.contact_email IS NOT NULL AND btrim(m.contact_email) <> ''
         ORDER BY COALESCE(m.posted_at, m.ingested_at) DESC
         LIMIT $1`,
        [limit],
    );
}

export async function insertOutreachDraft(row: {
    userId: string;
    tgMessageId: string;
    toEmail: string;
    subject: string;
    body: string;
}): Promise<TgOutreachDraft | null> {
    const inserted = await executeQuery<{ id: string }>(
        `INSERT INTO tg_outreach (user_id, tg_message_id, to_email, subject, body, status)
         VALUES ($1, $2, $3, $4, $5, 'draft')
         ON CONFLICT (user_id, tg_message_id, to_email) DO NOTHING
         RETURNING id::text AS id`,
        [row.userId, row.tgMessageId, row.toEmail, row.subject, row.body],
    );
    if (!inserted[0]) return null;
    return getOutreachDraft(row.userId, inserted[0].id);
}

export async function updateOutreachStatus(
    userId: string,
    id: string,
    patch: {
        status: TgOutreachStatus;
        sendMode?: TgOutreachSendMode | null;
        error?: string | null;
        sentAt?: Date | null;
    },
): Promise<TgOutreachDraft | null> {
    await executeQuery(
        `UPDATE tg_outreach
         SET status = $3,
             send_mode = COALESCE($4, send_mode),
             error = $5,
             sent_at = COALESCE($6, sent_at),
             updated_at = NOW()
         WHERE user_id = $1 AND id = $2`,
        [userId, id, patch.status, patch.sendMode ?? null, patch.error ?? null, patch.sentAt ?? null],
    );
    return getOutreachDraft(userId, id);
}
