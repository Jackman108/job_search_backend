import express from 'express';
import { registerRoute } from '@middlewares';
import { SjVacancyController } from './SjVacancyController.js';

export function registerSjVacancyRoutes(app: express.Application): void {
    /**
     * @swagger
     * /sj/vacancies:
     *   get:
     *     summary: SuperJob vacancies for the current user
     *     tags: [SuperJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List (may be empty)
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'get', '/sj/vacancies', SjVacancyController, 'list');
}
