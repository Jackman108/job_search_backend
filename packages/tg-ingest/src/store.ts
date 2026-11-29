import pkg from 'pg';

const { Pool } = pkg;

export type TgDbConfig = {
    connectionString?: string;
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    database?: string;
};

export function createPool(cfg: TgDbConfig): pkg.Pool {
    if (cfg.connectionString) return new Pool({ connectionString: cfg.connectionString });
    return new Pool({
        host: cfg.host || 'localhost',
        port: cfg.port || 5432,
        user: cfg.user || 'postgres',
        password: cfg.password || 'password',
        database: cfg.database || 'job_search',
    });
}

/** Ensure a tg_source row exists for channel; returns source id. */
export async function ensureSource(
    client: pkg.PoolClient,
    channelUsername: string | null,
    channelId: number | null,
): Promise<number | null> {
    if (!channelUsername && channelId == null) return null;

    if (channelUsername) {
        const found = await client.query<{ id: number }>(
            `SELECT id FROM tg_source WHERE lower(channel_username) = lower($1) LIMIT 1`,
            [channelUsername],
        );
        if (found.rows[0]) {
            if (channelId != null) {
                await client.query(`UPDATE tg_source SET channel_id = COALESCE(channel_id, $2) WHERE id = $1`, [
                    found.rows[0].id,
                    channelId,
                ]);
            }
            return found.rows[0].id;
        }
    }

    if (channelId != null) {
        const found = await client.query<{ id: number }>(`SELECT id FROM tg_source WHERE channel_id = $1 LIMIT 1`, [
            channelId,
        ]);
        if (found.rows[0]) {
            if (channelUsername) {
                await client.query(
                    `UPDATE tg_source SET channel_username = COALESCE(channel_username, $2) WHERE id = $1`,
                    [found.rows[0].id, channelUsername],
                );
            }
            return found.rows[0].id;
        }
    }

    const inserted = await client.query<{ id: number }>(
        `INSERT INTO tg_source (channel_username, channel_id) VALUES ($1, $2) RETURNING id`,
        [channelUsername, channelId],
    );
    return inserted.rows[0]?.id ?? null;
}

export async function upsertMessage(
    client: pkg.PoolClient,
    row: {
        sourceId: number;
        messageId: number;
        text: string | null;
        title: string | null;
        company: string | null;
        urls: string[];
        hhVacancyUrl: string | null;
        primaryUrl?: string | null;
        targetSite?: string | null;
        contactEmail?: string | null;
        contactPhone?: string | null;
        postedAt?: Date | null;
        createdAt: Date | null;
    },
): Promise<'inserted' | 'exists'> {
    const r = await client.query(
        `INSERT INTO tg_message
            (source_id, message_id, text, title, company, urls, hh_vacancy_url, primary_url, target_site,
             contact_email, contact_phone, posted_at, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,COALESCE($13, NOW()))
         ON CONFLICT (source_id, message_id) DO NOTHING
         RETURNING id`,
        [
            row.sourceId,
            row.messageId,
            row.text,
            row.title,
            row.company,
            row.urls,
            row.hhVacancyUrl,
            row.primaryUrl ?? row.hhVacancyUrl,
            row.targetSite ?? (row.hhVacancyUrl ? 'hh' : null),
            row.contactEmail ?? null,
            row.contactPhone ?? null,
            row.postedAt ?? row.createdAt,
            row.createdAt,
        ],
    );
    return r.rowCount && r.rowCount > 0 ? 'inserted' : 'exists';
}
