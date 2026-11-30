import type express from 'express';
import { validateSjJobsConfig } from './module.config.js';
import { registerSjJobRoutes } from './http/sjJob.routes.js';

export { sjJobsConfig } from './module.config.js';
export { enqueueSjSerpJob, enqueueSjApplyJob, enqueueSjFeedbackRefreshJob } from './application/sjJobService.js';
export { SjJobController } from './http/SjJobController.js';

export function register(app: express.Application): void {
    validateSjJobsConfig();
    registerSjJobRoutes(app);
}
