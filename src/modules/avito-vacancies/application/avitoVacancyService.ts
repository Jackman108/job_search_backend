import { listAvitoVacancies, upsertAvitoVacancy, type AvitoVacancyUpsert } from '../infra/avitoVacancyRepo.js';
import type { AvitoVacancyRow } from '../domain/types.js';

export async function listAvitoVacanciesForUser(userId: string): Promise<AvitoVacancyRow[]> {
    return listAvitoVacancies(userId);
}

export async function saveAvitoVacancy(data: AvitoVacancyUpsert, userId: string): Promise<void> {
    await upsertAvitoVacancy(userId, data);
}
