import { executeQuery } from '../../../utils/queryHelpers.js';
import type { TgInboxRow } from '../domain/types.js';

type DbRow = {
    id: string;
    source_id: number;
    channel_username: string | null;
    message_id: string;
    title: string | null;
    company: string | null;
    hh_vacancy_url: string | null;
    primary_url: string | null;
    target_site: string | null;
    urls: string[] | null;
    contact_email: string | null;
    contact_phone: string | null;
    posted_at: Date | string | null;
    ingested_at: Date | string;
};

function iso(v: Date | string | null | undefined): string | null {
    if (v == null) return null;
    return v instanceof Date ? v.toISOString() : String(v);
}

function mapRow(r: DbRow): TgInboxRow {
    return {
        id: String(r.id),
        sourceId: Number(r.source_id),
        channelUsername: r.channel_username,
        messageId: String(r.message_id),
        title: r.title,
        company: r.company,
        hhVacancyUrl: r.hh_vacancy_url,
        primaryUrl: r.primary_url || r.hh_vacancy_url,
        targetSite: r.target_site || (r.hh_vacancy_url ? 'hh' : null),
        urls: Array.isArray(r.urls) ? r.urls : [],
        contactEmail: r.contact_email,
        contactPhone: r.contact_phone,
        postedAt: iso(r.posted_at),
        ingestedAt: iso(r.ingested_at) || new Date(0).toISOString(),
    };
}

export async function listTgMessages(limit: number): Promise<TgInboxRow[]> {
    const rows = await executeQuery<DbRow>(
        `SELECT m.id::text AS id,
                m.source_id,
                s.channel_username,
                m.message_id::text AS message_id,
                m.title,
                m.company,
                m.hh_vacancy_url,
                m.primary_url,
                m.target_site,
                m.urls,
                m.contact_email,
                m.contact_phone,
                m.posted_at,
                m.ingested_at
         FROM tg_message m
         JOIN tg_source s ON s.id = m.source_id
         ORDER BY COALESCE(m.posted_at, m.ingested_at) DESC
         LIMIT $1`,
        [limit],
    );
    return rows.map(mapRow);
}
