import { listAvitoFeedbacks } from '../infra/avitoFeedbackRepo.js';
import type { AvitoFeedbackRow } from '../domain/types.js';

export async function listAvitoFeedbacksForUser(userId: string): Promise<AvitoFeedbackRow[]> {
    return listAvitoFeedbacks(userId);
}
