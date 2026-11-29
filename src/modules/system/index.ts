import type express from 'express';
import { validateSystemConfig } from './module.config.js';
import { registerConfigRoutes } from './http/config.routes.js';
import { registerHealthRoutes } from './http/health.routes.js';
import { registerSwaggerRoutes } from './http/swagger.routes.js';

export type { HealthPayload } from './domain/health.js';
export { buildHealthPayload, HEALTH_HTTP_PATH, HEALTH_WS_PATH } from './domain/health.js';
export type { FeatureFlags, OptionalFeature } from './domain/features.js';
export {
    CONFIG_HTTP_PATH,
    getFeatureFlags,
    isFeatureEnabled,
    OPTIONAL_FEATURES,
    parseFeatureFlags,
} from './domain/features.js';
export { systemConfig } from './module.config.js';
export { swaggerRouter, SWAGGER_MOUNT } from './http/swagger.routes.js';

/** Composition entry: health + public config + OpenAPI UI. */
export function register(app: express.Application): void {
    validateSystemConfig();
    registerHealthRoutes(app);
    registerConfigRoutes(app);
    registerSwaggerRoutes(app);
}
