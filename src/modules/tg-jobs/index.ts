import type express from 'express';
import { validateTgJobsConfig } from './module.config.js';
import { registerTgJobRoutes } from './http/tgJob.routes.js';

export { enqueueTgIngestJob } from './application/tgJobService.js';
export { TgJobController } from './http/TgJobController.js';
export { tgJobsConfig } from './module.config.js';

export function register(app: express.Application): void {
    validateTgJobsConfig();
    registerTgJobRoutes(app);
}
