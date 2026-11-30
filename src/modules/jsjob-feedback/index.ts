import type express from 'express';
import { validateJsJobFeedbackConfig } from './module.config.js';
import { registerJsJobFeedbackRoutes } from './http/jsjobFeedback.routes.js';

export type { JsJobFeedbackRow } from './domain/types.js';
export { listJsJobFeedbacksForUser, saveJsJobFeedback } from './application/jsjobFeedbackService.js';

export function register(app: express.Application): void {
    validateJsJobFeedbackConfig();
    registerJsJobFeedbackRoutes(app);
}
