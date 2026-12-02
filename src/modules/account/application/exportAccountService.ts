import { executeQuery } from '../../../utils/index.js';
import { listUserJobs } from '../../hh-jobs/index.js';
import { getUserProfile } from '../../profile/index.js';

type Row = Record<string, unknown>;

async function q(sql: string, params: unknown[]): Promise<Row[]> {
    try {
        return (await executeQuery(sql, params)) as Row[];
    } catch {
        return [];
    }
}

function stripSecrets(rows: Row[]): Row[] {
    return rows.map((r) => {
        const copy = { ...r };
        for (const k of Object.keys(copy)) {
            if (/password|secret|token|hash/i.test(k)) delete copy[k];
        }
        return copy;
    });
}

/** Minimal subject-access export (L1). Never includes HH passwords. */
export async function exportAccount(userId: string) {
    const [account] = await q(
        `SELECT id, email, created_at, updated_at, provider, is_blocked FROM users WHERE id = $1`,
        [userId],
    );
    const consents = await q(
        `SELECT type, version, accepted, created_at, ip FROM consents WHERE user_id = $1 ORDER BY created_at DESC`,
        [userId],
    );
    let profile: Row | null = null;
    try {
        const p = await getUserProfile(userId);
        profile = {
            first_name: p.first_name,
            last_name: p.last_name,
            avatar: p.avatar,
            balance: p.balance,
            spin_count: p.spin_count,
            successful_responses_count: p.successful_responses_count,
            current_status: p.current_status,
            board_flags: p.board_flags,
        };
    } catch {
        profile = null;
    }

    const searchProfiles = stripSecrets(
        await q(`SELECT * FROM vacancy_submit WHERE user_id = $1 ORDER BY id`, [userId]),
    );
    const hhCredentials = await q(`SELECT id, email, created_at, updated_at FROM vacancy_auth WHERE user_id = $1`, [
        userId,
    ]);
    const resumes = await q(`SELECT * FROM resumes WHERE user_id = $1`, [userId]);
    const vacancies = {
        hh: await q(`SELECT * FROM vacancies WHERE user_id = $1`, [userId]),
        sj: await q(`SELECT * FROM sj_vacancies WHERE user_id = $1`, [userId]),
        avito: await q(`SELECT * FROM avito_vacancies WHERE user_id = $1`, [userId]),
        jsjob: await q(`SELECT * FROM jsjob_vacancies WHERE user_id = $1`, [userId]),
    };
    const feedbacks = {
        hh: await q(`SELECT * FROM feedbacks WHERE user_id = $1`, [userId]),
        sj: await q(`SELECT * FROM sj_feedbacks WHERE user_id = $1`, [userId]),
        avito: await q(`SELECT * FROM avito_feedbacks WHERE user_id = $1`, [userId]),
        jsjob: await q(`SELECT * FROM jsjob_feedbacks WHERE user_id = $1`, [userId]),
    };
    const subscriptions = await q(`SELECT * FROM subscriptions WHERE user_id = $1`, [userId]);
    const payments = stripSecrets(await q(`SELECT * FROM payments WHERE user_id = $1`, [userId]));
    const notifications = await q(
        `SELECT * FROM app_notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 200`,
        [userId],
    );
    const jobsSummary = listUserJobs(userId, 50).map((j) => ({
        jobId: j.id,
        kind: j.kind,
        status: j.status,
        createdAt: j.createdAt,
    }));

    return {
        exportedAt: new Date().toISOString(),
        schemaVersion: 1,
        account: account ?? { id: userId },
        consents,
        profile,
        resumes,
        searchProfiles,
        hhCredentials,
        vacancies,
        feedbacks,
        subscriptions,
        payments,
        notifications,
        jobsSummary,
    };
}
