import { listSjVacancies, upsertSjVacancy, type SjVacancyUpsert } from '../infra/sjVacancyRepo.js';
import type { SjVacancyRow } from '../domain/types.js';

export async function listSjVacanciesForUser(userId: string): Promise<SjVacancyRow[]> {
    return listSjVacancies(userId);
}

export async function saveSjVacancy(data: SjVacancyUpsert, userId: string): Promise<void> {
    await upsertSjVacancy(userId, data);
}
