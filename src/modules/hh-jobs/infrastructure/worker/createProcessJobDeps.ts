import type { ProcessJobDeps } from '@market-hunter/hh-worker/job';
import { saveAvitoFeedback } from '../../../avito-feedback/index.js';
import { listAvitoVacanciesForUser, saveAvitoVacancy } from '../../../avito-vacancies/index.js';
import { getChatFeedback, saveChatFeedback } from '../../../feedback/index.js';
import { saveJsJobFeedback } from '../../../jsjob-feedback/index.js';
import { listJsJobVacanciesForUser, saveJsJobVacancy } from '../../../jsjob-vacancies/index.js';
import { incrementSpinCount, updateSuccessfulResponsesCount } from '../../../profile/index.js';
import { upsertResumeFromHh } from '../../../resume/index.js';
import { getVacancyAuthByUserId } from '../../../search-profile/index.js';
import { saveSjFeedback } from '../../../sj-feedback/index.js';
import { listSjVacanciesForUser, saveSjVacancy } from '../../../sj-vacancies/index.js';
import { getVacanciesUser, saveVacancy } from '../../../vacancies/index.js';
import { noopJobBroadcast } from './noopJobBroadcast.js';

function toLite(
    rows: { id: string; titleVacancy: string | null; titleCompany: string | null }[],
): { id: string; titleVacancy: string | null; titleCompany: string | null }[] {
    return rows.map((r) => ({
        id: r.id,
        titleVacancy: r.titleVacancy,
        titleCompany: r.titleCompany,
    }));
}

/**
 * API composition root: wire module ports + poll-only JobBroadcast into hh-worker.
 * Loaded by package CLI (`HH_WORKER_DEPS_FACTORY` override).
 */
export function createProcessJobDeps(): ProcessJobDeps {
    return {
        counters: {
            incrementSpinCount,
            updateSuccessfulResponsesCount,
        },
        broadcast: noopJobBroadcast,
        vacancyRepo: {
            saveVacancy,
            getVacanciesUser,
        },
        feedbackRepo: {
            saveChatFeedback,
            getChatFeedback,
        },
        resumeRepo: {
            upsertFromHh: upsertResumeFromHh,
        },
        sjVacancyRepo: {
            upsertVacancy: saveSjVacancy,
        },
        avitoVacancyRepo: {
            upsertVacancy: saveAvitoVacancy,
        },
        jsjobVacancyRepo: {
            upsertVacancy: saveJsJobVacancy,
        },
        sjFeedbackRepo: {
            upsertFeedback: saveSjFeedback,
        },
        avitoFeedbackRepo: {
            upsertFeedback: saveAvitoFeedback,
        },
        jsjobFeedbackRepo: {
            upsertFeedback: saveJsJobFeedback,
        },
        sjVacancySource: {
            listForUser: async (userId) => toLite(await listSjVacanciesForUser(userId)),
        },
        avitoVacancySource: {
            listForUser: async (userId) => toLite(await listAvitoVacanciesForUser(userId)),
        },
        jsjobVacancySource: {
            listForUser: async (userId) => toLite(await listJsJobVacanciesForUser(userId)),
        },
        credentialsRepo: {
            getDecryptedByUserId: async (userId, email) => {
                const rows = await getVacancyAuthByUserId(userId);
                if (!rows.length) return null;
                const match =
                    (email ? rows.find((r) => r.email === email && r.password) : undefined) ||
                    rows.find((r) => r.email && r.password) ||
                    rows[0];
                if (!match?.email || !match.password) return null;
                return { email: match.email, password: match.password };
            },
        },
    };
}
