import type pkg from 'pg';
import { normalizeTgText } from './normalize.js';
import { seedTgSources } from './seedSources.js';
import { ensureSource, upsertMessage } from './store.js';
import { scrapePublicChannel } from './tmePublicScrape.js';

export type OpenIngestResult = {
    inserted: number;
    skipped: number;
    channelsOk: number;
    channelsFail: number;
    errors: string[];
};

/**
 * Primary ingest: public t.me/s scrape for seed channels, last N days.
 * Does not require TG_BOT_TOKEN.
 */
export async function runOpenChannelIngest(opts: {
    pool: pkg.Pool;
    seedPath?: string;
    lookbackDays?: number;
    maxChannels?: number;
}): Promise<OpenIngestResult> {
    const { usernames, lookbackDays: seedDays } = await seedTgSources(opts.pool, opts.seedPath);
    const lookbackDays = opts.lookbackDays ?? seedDays;
    const list = opts.maxChannels != null ? usernames.slice(0, opts.maxChannels) : usernames;

    let inserted = 0;
    let skipped = 0;
    let channelsOk = 0;
    let channelsFail = 0;
    const errors: string[] = [];

    const client = await opts.pool.connect();
    try {
        for (const user of list) {
            try {
                const posts = await scrapePublicChannel(user, { lookbackDays });
                const sourceId = await ensureSource(client, user, null);
                if (sourceId == null) {
                    skipped += 1;
                    continue;
                }
                channelsOk += 1;
                for (const post of posts) {
                    const n = normalizeTgText(post.text);
                    const status = await upsertMessage(client, {
                        sourceId,
                        messageId: post.messageId,
                        text: post.text,
                        title: n.title,
                        company: n.company,
                        urls: n.urls,
                        hhVacancyUrl: n.hhVacancyUrl,
                        primaryUrl: n.primaryUrl,
                        targetSite: n.targetSite,
                        contactEmail: n.contactEmail,
                        contactPhone: n.contactPhone,
                        postedAt: post.postedAt,
                        createdAt: post.postedAt,
                    });
                    if (status === 'inserted') inserted += 1;
                    else skipped += 1;
                }
            } catch (err) {
                channelsFail += 1;
                const msg = err instanceof Error ? err.message : String(err);
                errors.push(`${user}: ${msg}`);
            }
        }
    } finally {
        client.release();
    }

    return { inserted, skipped, channelsOk, channelsFail, errors };
}
