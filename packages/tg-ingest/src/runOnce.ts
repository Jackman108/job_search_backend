import type pkg from 'pg';
import { pollOnce } from './pollBotApi.js';
import { ensureSource, upsertMessage } from './store.js';

export async function runIngestOnce(opts: {
    botToken: string;
    pool: pkg.Pool;
    offset?: number;
}): Promise<{ inserted: number; skipped: number; nextOffset: number | undefined }> {
    const { rows, nextOffset } = await pollOnce({
        botToken: opts.botToken,
        offset: opts.offset,
        timeoutSec: 0,
    });

    let inserted = 0;
    let skipped = 0;
    const client = await opts.pool.connect();
    try {
        for (const row of rows) {
            const sourceId = await ensureSource(client, row.channelUsername, row.channelId);
            if (sourceId == null) {
                skipped += 1;
                continue;
            }
            const status = await upsertMessage(client, {
                sourceId,
                messageId: row.messageId,
                text: row.text,
                title: row.title,
                company: row.company,
                urls: row.urls,
                hhVacancyUrl: row.hhVacancyUrl,
                primaryUrl: row.primaryUrl,
                targetSite: row.targetSite,
                createdAt: row.createdAt,
            });
            if (status === 'inserted') inserted += 1;
            else skipped += 1;
        }
    } finally {
        client.release();
    }
    return { inserted, skipped, nextOffset };
}
