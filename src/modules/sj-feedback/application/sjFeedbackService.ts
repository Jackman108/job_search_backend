import { listSjFeedbacks, upsertSjFeedback, type SjFeedbackUpsert } from '../infra/sjFeedbackRepo.js';
import type { SjFeedbackRow } from '../domain/types.js';

export async function listSjFeedbacksForUser(userId: string): Promise<SjFeedbackRow[]> {
    return listSjFeedbacks(userId);
}

export async function saveSjFeedback(data: SjFeedbackUpsert, userId: string): Promise<void> {
    await upsertSjFeedback(userId, data);
}
