import type express from 'express';
import { validateJsJobJobsConfig } from './module.config.js';
import { registerJsJobJobRoutes } from './http/jsjobJob.routes.js';

export { jsjobJobsConfig } from './module.config.js';
export { enqueueJsJobSerpJob, enqueueJsJobApplyJob } from './application/jsjobJobService.js';
export { JsJobJobController } from './http/JsJobJobController.js';

export function register(app: express.Application): void {
    validateJsJobJobsConfig();
    registerJsJobJobRoutes(app);
}
