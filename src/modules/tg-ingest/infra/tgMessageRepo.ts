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
    ingested_at: Date | string;
};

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
        ingestedAt: r.ingested_at instanceof Date ? r.ingested_at.toISOString() : String(r.ingested_at),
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
                m.ingested_at
         FROM tg_message m
         JOIN tg_source s ON s.id = m.source_id
         ORDER BY m.ingested_at DESC
         LIMIT $1`,
        [limit],
    );
    return rows.map(mapRow);
}
