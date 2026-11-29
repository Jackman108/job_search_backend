import { listJsJobVacancies, upsertJsJobVacancy, type JsJobVacancyUpsert } from '../infra/jsjobVacancyRepo.js';
import type { JsJobVacancyRow } from '../domain/types.js';

export async function listJsJobVacanciesForUser(userId: string): Promise<JsJobVacancyRow[]> {
    return listJsJobVacancies(userId);
}

export async function saveJsJobVacancy(data: JsJobVacancyUpsert, userId: string): Promise<void> {
    await upsertJsJobVacancy(userId, data);
}
