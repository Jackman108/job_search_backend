import express from 'express';
import { registerRoute } from '@middlewares';
import { SjFeedbackController } from './SjFeedbackController.js';

export function registerSjFeedbackRoutes(app: express.Application): void {
    /**
     * @swagger
     * /sj/feedback:
     *   get:
     *     summary: SuperJob feedback for the current user
     *     tags: [SuperJob]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List (may be empty)
     *       401:
     *         description: Unauthorized
     */
    registerRoute(app, 'get', '/sj/feedback', SjFeedbackController, 'list');
}
