import type express from 'express';
import { validateSjJobsConfig } from './module.config.js';

export { sjJobsConfig } from './module.config.js';

/** Shell: routes for sjSerp/sjApply land with OPEN-WORK #21. */
export function register(_app: express.Application): void {
    validateSjJobsConfig();
}
