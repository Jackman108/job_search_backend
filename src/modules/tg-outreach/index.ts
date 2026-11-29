import type express from 'express';
import { validateTgOutreachConfig } from './module.config.js';
import { registerTgOutreachRoutes } from './http/tgOutreach.routes.js';

export { tgOutreachConfig, resolveSendMode } from './module.config.js';
export { buildOutreachDraftText } from './domain/draftText.js';
export { TgOutreachController } from './http/TgOutreachController.js';

export function register(app: express.Application): void {
    validateTgOutreachConfig();
    registerTgOutreachRoutes(app);
}
