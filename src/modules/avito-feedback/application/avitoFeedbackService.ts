import { listAvitoFeedbacks, upsertAvitoFeedback, type AvitoFeedbackUpsert } from '../infra/avitoFeedbackRepo.js';
import type { AvitoFeedbackRow } from '../domain/types.js';

export async function listAvitoFeedbacksForUser(userId: string): Promise<AvitoFeedbackRow[]> {
    return listAvitoFeedbacks(userId);
}

export async function saveAvitoFeedback(data: AvitoFeedbackUpsert, userId: string): Promise<void> {
    await upsertAvitoFeedback(userId, data);
}
