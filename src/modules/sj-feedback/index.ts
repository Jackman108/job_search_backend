import type express from 'express';
import { validateSjFeedbackConfig } from './module.config.js';
import { registerSjFeedbackRoutes } from './http/sjFeedback.routes.js';

export type { SjFeedbackRow } from './domain/types.js';
export { listSjFeedbacksForUser, saveSjFeedback } from './application/sjFeedbackService.js';
export { SjFeedbackController } from './http/SjFeedbackController.js';
export { sjFeedbackConfig, sjFeedbackTableIdent } from './module.config.js';

export function register(app: express.Application): void {
    validateSjFeedbackConfig();
    registerSjFeedbackRoutes(app);
}
