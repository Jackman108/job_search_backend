import type express from 'express';
import { validateTgIngestConfig } from './module.config.js';
import { registerTgInboxRoutes } from './http/tgInbox.routes.js';

export type { TgInboxRow } from './domain/types.js';
export { listTgInbox } from './application/tgInboxService.js';
export { TgInboxController } from './http/TgInboxController.js';
export { tgIngestConfig } from './module.config.js';

export function register(app: express.Application): void {
    validateTgIngestConfig();
    registerTgInboxRoutes(app);
}
