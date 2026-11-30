import express from 'express';
import { registerRoute } from '@middlewares';
import { AvitoVacancyController } from './AvitoVacancyController.js';

export function registerAvitoVacancyRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/avito/vacancies', AvitoVacancyController, 'list');
}
