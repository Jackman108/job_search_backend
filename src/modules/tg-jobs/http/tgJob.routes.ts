import express from 'express';
import { registerRoute } from '@middlewares';
import { TgJobController } from './TgJobController.js';

export function registerTgJobRoutes(app: express.Application): void {
    registerRoute(app, 'post', '/tg/start-ingest', TgJobController, 'startIngest');
    registerRoute(app, 'post', '/tg/apply', TgJobController, 'applyFromTg');
    registerRoute(app, 'post', '/tg/refresh-feedback', TgJobController, 'refreshFeedback');
}
