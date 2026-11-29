import type { ProcessJobDeps } from '@market-hunter/hh-worker/job';
import { getChatFeedback, saveChatFeedback } from '../../../feedback/index.js';
import { incrementSpinCount, updateSuccessfulResponsesCount } from '../../../profile/index.js';
import { upsertResumeFromHh } from '../../../resume/index.js';
import { getVacancyAuthByUserId } from '../../../search-profile/index.js';
import { saveAvitoVacancy } from '../../../avito-vacancies/index.js';
import { saveJsJobVacancy } from '../../../jsjob-vacancies/index.js';
import { saveSjVacancy } from '../../../sj-vacancies/index.js';
import { getVacanciesUser, saveVacancy } from '../../../vacancies/index.js';
import { noopJobBroadcast } from './noopJobBroadcast.js';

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
