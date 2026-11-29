import express from 'express';
import { registerRoute } from '@middlewares';
import { TgInboxController } from './TgInboxController.js';

export function registerTgInboxRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/tg/messages', TgInboxController, 'list');
}
