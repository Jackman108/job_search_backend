import type express from 'express';
import { validateSjVacanciesConfig } from './module.config.js';
import { registerSjVacancyRoutes } from './http/sjVacancy.routes.js';

export type { SjVacancyRow } from './domain/types.js';
export { listSjVacanciesForUser, saveSjVacancy } from './application/sjVacancyService.js';
export { SjVacancyController } from './http/SjVacancyController.js';
export { sjVacanciesConfig, sjVacancyTableIdent } from './module.config.js';

export function register(app: express.Application): void {
    validateSjVacanciesConfig();
    registerSjVacancyRoutes(app);
}
