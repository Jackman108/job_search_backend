import fs from 'fs';
import path from 'path';
import type pkg from 'pg';
import { ensureSource } from './store.js';

export type ChannelSeed = {
    lookbackDays?: number;
    channels: string[];
};

export function loadChannelSeed(seedPath?: string): ChannelSeed {
    const p =
        seedPath ||
        process.env.TG_CHANNELS_SEED ||
        path.resolve(process.cwd(), 'data/tg-channels.seed.json');
    const raw = fs.readFileSync(p, 'utf8');
    const j = JSON.parse(raw) as ChannelSeed;
    if (!Array.isArray(j.channels) || j.channels.length === 0) {
        throw new Error(`TG channel seed empty: ${p}`);
    }
    return {
        lookbackDays: j.lookbackDays ?? 7,
        channels: j.channels.map((c) => String(c).replace(/^@/, '').trim()).filter(Boolean),
    };
}

/** Ensure tg_source rows for every seed username. */
export async function seedTgSources(
    pool: pkg.Pool,
    seedPath?: string,
): Promise<{ usernames: string[]; lookbackDays: number }> {
    const seed = loadChannelSeed(seedPath);
    const client = await pool.connect();
    try {
        for (const u of seed.channels) {
            await ensureSource(client, u, null);
        }
    } finally {
        client.release();
    }
    return { usernames: seed.channels, lookbackDays: seed.lookbackDays ?? 7 };
}
