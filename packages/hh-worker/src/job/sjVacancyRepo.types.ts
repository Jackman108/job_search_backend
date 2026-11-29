/** Board vacancy row written by sjSerp (TEXT ids). */
export type SjVacancySaveRecord = {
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

export type SjVacancyRepo = {
    upsertVacancy(data: SjVacancySaveRecord, userId: string): Promise<void>;
};
