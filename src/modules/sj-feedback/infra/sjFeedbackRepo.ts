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
