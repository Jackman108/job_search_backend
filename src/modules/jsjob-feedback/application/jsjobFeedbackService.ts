import { listJsJobFeedbacks } from '../infra/jsjobFeedbackRepo.js';
import type { JsJobFeedbackRow } from '../domain/types.js';

export async function listJsJobFeedbacksForUser(userId: string): Promise<JsJobFeedbackRow[]> {
    return listJsJobFeedbacks(userId);
}
