import { listSjFeedbacks } from '../infra/sjFeedbackRepo.js';
import type { SjFeedbackRow } from '../domain/types.js';

export async function listSjFeedbacksForUser(userId: string): Promise<SjFeedbackRow[]> {
    return listSjFeedbacks(userId);
}
