import express from 'express';
import { registerRoute } from '@middlewares';
import { SjJobController } from './SjJobController.js';

export function registerSjJobRoutes(app: express.Application): void {
    /**
     * @swagger
     * /sj/serp:
     *   post:
     *     summary: Queue SuperJob vacancy search into sj_vacancies
     *     tags: [SuperJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/sj/serp', SjJobController, 'startSerp');

    /**
     * @swagger
     * /sj/apply:
     *   post:
     *     summary: Queue SuperJob API apply for one vacancy URL
     *     tags: [SuperJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/sj/apply', SjJobController, 'startApply');

    /**
     * @swagger
     * /sj/feedback/refresh:
     *   post:
     *     summary: Queue SuperJob feedback refresh into sj_feedbacks
     *     tags: [SuperJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/sj/feedback/refresh', SjJobController, 'refreshFeedback');
}
