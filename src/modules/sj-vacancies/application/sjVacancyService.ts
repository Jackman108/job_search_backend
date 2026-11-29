import { listSjVacancies } from '../infra/sjVacancyRepo.js';
import type { SjVacancyRow } from '../domain/types.js';

export async function listSjVacanciesForUser(userId: string): Promise<SjVacancyRow[]> {
    return listSjVacancies(userId);
}
