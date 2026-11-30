import { executeQuery } from '../../../utils/queryHelpers.js';
import { avitoVacancyTableIdent } from '../module.config.js';
import type { AvitoVacancyRow } from '../domain/types.js';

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

function mapRow(r: DbRow): AvitoVacancyRow {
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

export async function listAvitoVacancies(userId: string): Promise<AvitoVacancyRow[]> {
    const table = avitoVacancyTableIdent();
    const rows = await executeQuery<DbRow>(
        `SELECT id, title_vacancy, url_vacancy, title_company, url_company,
                vacancy_status, response_date, contact_email, contact_phone, posted_at
         FROM ${table} WHERE user_id = $1
         ORDER BY COALESCE(posted_at, response_date) DESC NULLS LAST`,
        [userId],
    );
    return rows.map(mapRow);
}

export type AvitoVacancyUpsert = {
    id: string;
    title_vacancy: string | null;
    url_vacancy: string | null;
    title_company: string | null;
    url_company: string | null;
    vacancy_status: string | null;
    response_date: Date | string | null;
    contact_email?: string | null;
    contact_phone?: string | null;
    posted_at?: Date | string | null;
};

export async function upsertAvitoVacancy(userId: string, data: AvitoVacancyUpsert): Promise<void> {
    const table = avitoVacancyTableIdent();
    await executeQuery(
        `INSERT INTO ${table} (
            user_id, id, title_vacancy, url_vacancy, title_company, url_company,
            vacancy_status, response_date, contact_email, contact_phone, posted_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (user_id, id) DO UPDATE SET
            title_vacancy = EXCLUDED.title_vacancy,
            url_vacancy = EXCLUDED.url_vacancy,
            title_company = EXCLUDED.title_company,
            url_company = EXCLUDED.url_company,
            vacancy_status = COALESCE(EXCLUDED.vacancy_status, ${table}.vacancy_status),
            response_date = COALESCE(EXCLUDED.response_date, ${table}.response_date),
            contact_email = COALESCE(EXCLUDED.contact_email, ${table}.contact_email),
            contact_phone = COALESCE(EXCLUDED.contact_phone, ${table}.contact_phone),
            posted_at = COALESCE(EXCLUDED.posted_at, ${table}.posted_at)`,
        [
            userId,
            data.id,
            data.title_vacancy,
            data.url_vacancy,
            data.title_company,
            data.url_company,
            data.vacancy_status,
            data.response_date,
            data.contact_email ?? null,
            data.contact_phone ?? null,
            data.posted_at ?? null,
        ],
    );
}
