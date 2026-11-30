import { listJsJobFeedbacks, upsertJsJobFeedback, type JsJobFeedbackUpsert } from '../infra/jsjobFeedbackRepo.js';
import type { JsJobFeedbackRow } from '../domain/types.js';

export async function listJsJobFeedbacksForUser(userId: string): Promise<JsJobFeedbackRow[]> {
    return listJsJobFeedbacks(userId);
}

export async function saveJsJobFeedback(data: JsJobFeedbackUpsert, userId: string): Promise<void> {
    await upsertJsJobFeedback(userId, data);
}
