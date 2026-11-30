import express from 'express';
import { registerRoute } from '@middlewares';
import { JsJobVacancyController } from './JsJobVacancyController.js';

export function registerJsJobVacancyRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/jsjob/vacancies', JsJobVacancyController, 'list');
}
