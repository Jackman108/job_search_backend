import { executeQuery } from '../../../utils/queryHelpers.js';
import { sjFeedbackTableIdent } from '../module.config.js';
import type { SjFeedbackRow } from '../domain/types.js';

type DbRow = {
    id: string;
    vacancy_id: string;
    feedback_text: string | null;
    feedback_date: Date | string | null;
    response_status: string | null;
    title_vacancy: string | null;
    title_company: string | null;
};

function iso(v: Date | string | null | undefined): string | null {
    if (v == null) return null;
    return v instanceof Date ? v.toISOString() : String(v);
}

function mapRow(r: DbRow): SjFeedbackRow {
    return {
        id: String(r.id),
        vacancyId: String(r.vacancy_id),
        feedbackText: r.feedback_text,
        feedbackDate: iso(r.feedback_date),
        responseStatus: r.response_status,
        titleVacancy: r.title_vacancy,
        titleCompany: r.title_company,
    };
}

export async function listSjFeedbacks(userId: string): Promise<SjFeedbackRow[]> {
    const table = sjFeedbackTableIdent();
    const rows = await executeQuery<DbRow>(
        `SELECT id, vacancy_id, feedback_text, feedback_date, response_status, title_vacancy, title_company
         FROM ${table}
         WHERE user_id = $1
         ORDER BY feedback_date DESC NULLS LAST`,
        [userId],
    );
    return rows.map(mapRow);
}

export type SjFeedbackUpsert = {
    id: string;
    vacancy_id: string;
    feedback_text: string | null;
    feedback_date: Date | string | null;
    response_status: string | null;
    title_vacancy: string | null;
    title_company: string | null;
};

export async function upsertSjFeedback(userId: string, data: SjFeedbackUpsert): Promise<void> {
    const table = sjFeedbackTableIdent();
    await executeQuery(
        `INSERT INTO ${table} (
            user_id, id, vacancy_id, feedback_text, feedback_date, response_status, title_vacancy, title_company
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (user_id, id) DO UPDATE SET
            vacancy_id = EXCLUDED.vacancy_id,
            feedback_text = COALESCE(EXCLUDED.feedback_text, ${table}.feedback_text),
            feedback_date = COALESCE(EXCLUDED.feedback_date, ${table}.feedback_date),
            response_status = COALESCE(EXCLUDED.response_status, ${table}.response_status),
            title_vacancy = COALESCE(EXCLUDED.title_vacancy, ${table}.title_vacancy),
            title_company = COALESCE(EXCLUDED.title_company, ${table}.title_company)`,
        [
            userId,
            data.id,
            data.vacancy_id,
            data.feedback_text,
            data.feedback_date,
            data.response_status,
            data.title_vacancy,
            data.title_company,
        ],
    );
}
