import { executeQuery } from '../../../utils/queryHelpers.js';
import { sjVacancyTableIdent } from '../module.config.js';
import type { SjVacancyRow } from '../domain/types.js';

type DbRow = {
    id: string;
    title_vacancy: string | null;
    url_vacancy: string | null;
    title_company: string | null;
    url_company: string | null;
    vacancy_status: string | null;
    response_date: Date | string | null;
    contact_email: string | null;
    contact_phone: string | null;
    posted_at: Date | string | null;
};

function iso(v: Date | string | null | undefined): string | null {
    if (v == null) return null;
    return v instanceof Date ? v.toISOString() : String(v);
}

function mapRow(r: DbRow): SjVacancyRow {
    return {
        id: String(r.id),
        titleVacancy: r.title_vacancy,
        urlVacancy: r.url_vacancy,
        titleCompany: r.title_company,
        urlCompany: r.url_company,
        vacancyStatus: r.vacancy_status,
        responseDate: iso(r.response_date),
        contactEmail: r.contact_email,
        contactPhone: r.contact_phone,
        postedAt: iso(r.posted_at),
    };
}

export async function listSjVacancies(userId: string): Promise<SjVacancyRow[]> {
    const table = sjVacancyTableIdent();
    const rows = await executeQuery<DbRow>(
        `SELECT id, title_vacancy, url_vacancy, title_company, url_company,
                vacancy_status, response_date, contact_email, contact_phone, posted_at
         FROM ${table}
         WHERE user_id = $1
         ORDER BY COALESCE(posted_at, response_date) DESC NULLS LAST`,
        [userId],
    );
    return rows.map(mapRow);
}
