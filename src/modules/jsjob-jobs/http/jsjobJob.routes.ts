import express from 'express';
import { registerRoute } from '@middlewares';
import { JsJobJobController } from './JsJobJobController.js';

export function registerJsJobJobRoutes(app: express.Application): void {
    /**
     * @swagger
     * /jsjob/serp:
     *   post:
     *     summary: Queue JS Job harness search into jsjob_vacancies
     *     tags: [JsJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/jsjob/serp', JsJobJobController, 'startSerp');

    /**
     * @swagger
     * /jsjob/apply:
     *   post:
     *     summary: Queue JS Job harness apply for one vacancy URL
     *     tags: [JsJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       202:
     *         description: Queued
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'post', '/jsjob/apply', JsJobJobController, 'startApply');
}
