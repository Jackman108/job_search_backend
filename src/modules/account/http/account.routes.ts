import type express from 'express';
import { registerRoute } from '@middlewares';
import { AccountController } from './AccountController.js';

export function registerAccountRoutes(app: express.Application): void {
    /**
     * @swagger
     * /account/export:
     *   get:
     *     summary: Export account data (JSON)
     *     tags: [Account]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Subject-access JSON export
     */
    registerRoute(app, 'get', '/account/export', AccountController, 'export');

    /**
     * @swagger
     * /account:
     *   delete:
     *     summary: Delete account and related data
     *     tags: [Account]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Account erased
     */
    registerRoute(app, 'delete', '/account', AccountController, 'destroy');
}
