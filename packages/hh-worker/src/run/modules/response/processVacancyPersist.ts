import { VACANCY_STATUS } from '@market-hunter/hh-worker/config';
import { ProcessVacancyParams } from '@market-hunter/hh-worker/types';
import type { VacancyRepo } from '../../../job/vacancyRepo.types.js';

export async function saveSkip(
    data: ProcessVacancyParams['data'],
    userId: string,
    counters: ProcessVacancyParams['counters'],
    vacancyRepo: VacancyRepo,
    reason: string,
): Promise<void> {
    counters.skippedCount++;
    data.vacancy_status = VACANCY_STATUS.SKIP;
    await vacancyRepo.saveVacancy(data, userId);
    console.log(`Vacancy ${data.id} skipped (${reason}) → status ${VACANCY_STATUS.SKIP} · ${data.title_vacancy}`);
}

export async function saveFail(
    data: ProcessVacancyParams['data'],
    _userId: string,
    counters: ProcessVacancyParams['counters'],
    _vacancyRepo: VacancyRepo,
    reason: string,
): Promise<void> {
    // Do NOT persist failures — only SUCCESS / intentional skips belong in shared vacancies.
    counters.failedCount++;
    if (!counters.failReasons) counters.failReasons = {};
    counters.failReasons[reason] = (counters.failReasons[reason] ?? 0) + 1;
    console.log(`Vacancy ${data.id} failed (${reason}) — not saved · ${data.title_vacancy}`);
}

export async function saveSuccess(
    data: ProcessVacancyParams['data'],
    userId: string,
    counters: ProcessVacancyParams['counters'],
    vacancyRepo: VacancyRepo,
): Promise<void> {
    counters.successfullySubmittedCount++;
    data.vacancy_status = VACANCY_STATUS.SUCCESS;
    await vacancyRepo.saveVacancy(data, userId);
    console.log(`Vacancy ${data.id} saved as success · ${data.title_vacancy}`);
}
