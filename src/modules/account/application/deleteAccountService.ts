import { executeQuery } from '../../../utils/index.js';
import { invalidateUserProfileCache } from '../../profile/index.js';
import { wipeUserJobs } from './wipeUserJobs.js';

/** Backend-only tables (no FK to users) — wipe before deleting the user row. */
const ORPHAN_USER_TABLES = [
    'vacancies',
    'feedbacks',
    'sj_vacancies',
    'sj_feedbacks',
    'avito_vacancies',
    'avito_feedbacks',
    'jsjob_vacancies',
    'jsjob_feedbacks',
    'app_notifications',
    'tg_outreach',
] as const;

async function wipeOrphanTables(userId: string): Promise<void> {
    for (const table of ORPHAN_USER_TABLES) {
        try {
            await executeQuery(`DELETE FROM ${table} WHERE user_id = $1`, [userId]);
        } catch {
            /* table may be missing when feature never migrated */
        }
    }
    try {
        await executeQuery(
            `DELETE FROM crypto_payments WHERE payment_id IN (SELECT id FROM payments WHERE user_id = $1)`,
            [userId],
        );
    } catch {
        /* optional */
    }
    try {
        await executeQuery(
            `DELETE FROM webpay_payments WHERE payment_id IN (SELECT id FROM payments WHERE user_id = $1)`,
            [userId],
        );
    } catch {
        /* optional */
    }
    // payments / subscriptions usually cascade via Prisma FK; wipe explicitly if FK missing
    for (const table of [
        'payments',
        'subscriptions',
        'vacancy_submit',
        'vacancy_auth',
        'profiles',
        'resumes',
    ] as const) {
        try {
            await executeQuery(`DELETE FROM ${table} WHERE user_id = $1`, [userId]);
        } catch {
            /* cascade or missing */
        }
    }
}

/**
 * Full account erase (L1): cancel jobs → orphan SQL → DELETE users (Prisma cascades).
 * Shared Postgres: auth identity removed by `DELETE FROM users`.
 */
export async function deleteAccount(userId: string): Promise<{ ok: true; jobs: ReturnType<typeof wipeUserJobs> }> {
    const jobs = wipeUserJobs(userId);
    await wipeOrphanTables(userId);
    await executeQuery(`DELETE FROM users WHERE id = $1`, [userId]);
    invalidateUserProfileCache(userId);
    return { ok: true, jobs };
}
