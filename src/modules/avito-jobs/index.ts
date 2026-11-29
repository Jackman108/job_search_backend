import type express from 'express';
import { validateAvitoJobsConfig } from './module.config.js';
import { registerAvitoJobRoutes } from './http/avitoJob.routes.js';

export { avitoJobsConfig } from './module.config.js';
export { enqueueAvitoSerpJob, enqueueAvitoApplyJob } from './application/avitoJobService.js';
export { AvitoJobController } from './http/AvitoJobController.js';

export function register(app: express.Application): void {
    validateAvitoJobsConfig();
    registerAvitoJobRoutes(app);
}
