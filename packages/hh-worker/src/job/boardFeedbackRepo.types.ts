/** Board feedback row written by site refresh jobs (TEXT ids). */
export type BoardFeedbackSaveRecord = {
    id: string;
    vacancy_id: string;
    feedback_text: string | null;
    feedback_date: Date | string | null;
    response_status: string | null;
    title_vacancy: string | null;
    title_company: string | null;
};

export type BoardFeedbackRepo = {
    upsertFeedback(data: BoardFeedbackSaveRecord, userId: string): Promise<void>;
};

/** Lite vacancy rows used to seed harness feedback. */
export type BoardVacancyLite = {
    id: string;
    titleVacancy: string | null;
    titleCompany: string | null;
};

export type BoardVacancySource = {
    listForUser(userId: string): Promise<BoardVacancyLite[]>;
};
