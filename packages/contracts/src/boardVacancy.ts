import type { BoardSite } from './boardSite.js';

/** Shared shape for per-board vacancy rows (SJ/Avito/JS — TEXT ids). HH keeps bigint in its module. */
export type BoardVacancyRow = {
    id: string;
    titleVacancy: string | null;
    urlVacancy: string | null;
    titleCompany: string | null;
    urlCompany: string | null;
    vacancyStatus: string | null;
    responseDate: string | null;
    contactEmail?: string | null;
    contactPhone?: string | null;
    postedAt?: string | null;
};

export type BoardFeedbackRow = {
    id: string;
    vacancyId: string;
    feedbackText: string | null;
    feedbackDate: string | null;
    responseStatus: string | null;
    titleVacancy: string | null;
    titleCompany: string | null;
};

export type BoardContourSite = Exclude<BoardSite, 'hh'>;
