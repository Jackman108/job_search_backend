import express from 'express';
import { registerRoute } from '@middlewares';
import { AvitoJobController } from './AvitoJobController.js';

export function registerAvitoJobRoutes(app: express.Application): void {
    /**
     * @swagger
     * /avito/serp:
     *   post:
     *     summary: Queue Avito vacancy search into avito_vacancies
     *     tags: [Avito]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/avito/serp', AvitoJobController, 'startSerp');

    /**
     * @swagger
     * /avito/apply:
     *   post:
     *     summary: Queue Avito apply for one vacancy URL
     *     tags: [Avito]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/avito/apply', AvitoJobController, 'startApply');

    /**
     * @swagger
     * /avito/feedback/refresh:
     *   post:
     *     summary: Queue Avito feedback refresh into avito_feedbacks
     *     tags: [Avito]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/avito/feedback/refresh', AvitoJobController, 'refreshFeedback');
}
