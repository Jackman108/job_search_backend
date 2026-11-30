import type express from 'express';
import { validateAvitoVacanciesConfig } from './module.config.js';
import { registerAvitoVacancyRoutes } from './http/avitoVacancy.routes.js';

export type { AvitoVacancyRow } from './domain/types.js';
export { listAvitoVacanciesForUser, saveAvitoVacancy } from './application/avitoVacancyService.js';
export { AvitoVacancyController } from './http/AvitoVacancyController.js';
export { avitoVacanciesConfig, avitoVacancyTableIdent } from './module.config.js';

export function register(app: express.Application): void {
    validateAvitoVacanciesConfig();
    registerAvitoVacancyRoutes(app);
}
