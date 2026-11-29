import { createPool } from './store.js';
import { runIngestOnce } from './runOnce.js';

function dbConfigFromEnv() {
    if (process.env.DATABASE_URL) return { connectionString: process.env.DATABASE_URL };
    return {
        host: process.env.DB_HOST || process.env.POSTGRES_HOST || 'localhost',
        port: Number(process.env.DB_PORT || process.env.POSTGRES_PORT || 5432),
        user: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
        password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'password',
        database: process.env.DB_NAME || process.env.POSTGRES_DB || 'job_search',
    };
}

async function main() {
    const botToken = process.env.TG_BOT_TOKEN;
    if (!botToken) {
        console.error('TG_BOT_TOKEN is required');
        process.exit(1);
    }
    const offsetRaw = process.env.TG_UPDATES_OFFSET;
    const offset = offsetRaw ? Number(offsetRaw) : undefined;
    const pool = createPool(dbConfigFromEnv());
    try {
        const result = await runIngestOnce({ botToken, pool, offset });
        console.log(
            JSON.stringify({
                ok: true,
                inserted: result.inserted,
                skipped: result.skipped,
                nextOffset: result.nextOffset ?? null,
            }),
        );
    } finally {
        await pool.end();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
