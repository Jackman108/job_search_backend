import type express from 'express';
import { validateAvitoFeedbackConfig } from './module.config.js';
import { registerAvitoFeedbackRoutes } from './http/avitoFeedback.routes.js';

export type { AvitoFeedbackRow } from './domain/types.js';
export { listAvitoFeedbacksForUser, saveAvitoFeedback } from './application/avitoFeedbackService.js';

export function register(app: express.Application): void {
    validateAvitoFeedbackConfig();
    registerAvitoFeedbackRoutes(app);
}
