import type express from 'express';
import { CONFIG_HTTP_PATH, getFeatureFlags } from '../domain/features.js';

/**
 * @openapi
 * /config:
 *   get:
 *     tags: [System]
 *     summary: Public client config (enabled optional features)
 *     responses:
 *       200:
 *         description: Feature flags; core HH flow is always on and not listed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 features:
 *                   type: object
 *                   additionalProperties:
 *                     type: boolean
 */
export function registerConfigRoutes(app: express.Application): void {
    app.get(CONFIG_HTTP_PATH, (_req, res) => {
        res.status(200).json({ features: getFeatureFlags() });
    });
}
