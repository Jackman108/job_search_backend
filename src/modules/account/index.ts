import type express from 'express';
import { validateAccountConfig } from './module.config.js';
import { registerAccountRoutes } from './http/account.routes.js';

export { deleteAccount } from './application/deleteAccountService.js';
export { exportAccount } from './application/exportAccountService.js';
export { accountConfig } from './module.config.js';

export function register(app: express.Application): void {
    validateAccountConfig();
    registerAccountRoutes(app);
}
