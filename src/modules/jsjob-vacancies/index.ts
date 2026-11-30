import type express from 'express';
import { validateJsJobVacanciesConfig } from './module.config.js';
import { registerJsJobVacancyRoutes } from './http/jsjobVacancy.routes.js';

export type { JsJobVacancyRow } from './domain/types.js';
export { listJsJobVacanciesForUser, saveJsJobVacancy } from './application/jsjobVacancyService.js';
export { JsJobVacancyController } from './http/JsJobVacancyController.js';
export { jsjobVacanciesConfig, jsjobVacancyTableIdent } from './module.config.js';

export function register(app: express.Application): void {
    validateJsJobVacanciesConfig();
    registerJsJobVacancyRoutes(app);
}
