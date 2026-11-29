import express from 'express';
import { registerRoute } from '@middlewares';
import { TgOutreachController } from './TgOutreachController.js';

export function registerTgOutreachRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/tg/outreach', TgOutreachController, 'list');
    registerRoute(app, 'post', '/tg/outreach/drafts', TgOutreachController, 'create');
    registerRoute(app, 'post', '/tg/outreach/drafts/:id/approve', TgOutreachController, 'approve');
    registerRoute(app, 'post', '/tg/outreach/drafts/:id/send', TgOutreachController, 'send');
}
