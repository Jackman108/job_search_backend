import express from 'express';
import { register as registerFeedback } from '../modules/feedback/index.js';
import { register as registerHhJobs } from '../modules/hh-jobs/index.js';
import { register as registerNotifications } from '../modules/notifications/index.js';
import { register as registerPayments } from '../modules/payments/index.js';
import { register as registerAccount } from '../modules/account/index.js';
import { register as registerProfile } from '../modules/profile/index.js';
import { register as registerResume } from '../modules/resume/index.js';
import { register as registerSearchProfile } from '../modules/search-profile/index.js';
import { register as registerSubscriptions } from '../modules/subscriptions/index.js';
import { isFeatureEnabled, register as registerSystem } from '../modules/system/index.js';
import { register as registerAvitoFeedback } from '../modules/avito-feedback/index.js';
import { register as registerAvitoJobs } from '../modules/avito-jobs/index.js';
import { register as registerAvitoVacancies } from '../modules/avito-vacancies/index.js';
import { register as registerJsJobFeedback } from '../modules/jsjob-feedback/index.js';
import { register as registerJsJobJobs } from '../modules/jsjob-jobs/index.js';
import { register as registerJsJobVacancies } from '../modules/jsjob-vacancies/index.js';
import { register as registerSjFeedback } from '../modules/sj-feedback/index.js';
import { register as registerSjJobs } from '../modules/sj-jobs/index.js';
import { register as registerSjVacancies } from '../modules/sj-vacancies/index.js';
import { register as registerTgIngest } from '../modules/tg-ingest/index.js';
import { register as registerTgJobs } from '../modules/tg-jobs/index.js';
import { register as registerTgOutreach } from '../modules/tg-outreach/index.js';
import { register as registerVacancies } from '../modules/vacancies/index.js';

/**
 * Mount domain modules + system (health/config/OpenAPI).
 * Optional boards are gated by `FEATURES_ENABLED` (launch scope = HH core only).
 */
export const initializeRoutes = (app: express.Application) => {
    registerSystem(app);
    registerProfile(app);
    registerAccount(app);
    registerNotifications(app);
    registerSearchProfile(app);
    registerVacancies(app);
    registerFeedback(app);
    if (isFeatureEnabled('superjob')) {
        registerSjVacancies(app);
        registerSjFeedback(app);
        registerSjJobs(app);
    }
    if (isFeatureEnabled('avito')) {
        registerAvitoVacancies(app);
        registerAvitoFeedback(app);
        registerAvitoJobs(app);
    }
    if (isFeatureEnabled('jsjob')) {
        registerJsJobVacancies(app);
        registerJsJobFeedback(app);
        registerJsJobJobs(app);
    }
    registerResume(app);
    registerSubscriptions(app);
    registerPayments(app);
    registerHhJobs(app);
    if (isFeatureEnabled('telegram')) {
        registerTgIngest(app);
        registerTgJobs(app);
    }
    if (isFeatureEnabled('tgOutreach')) {
        registerTgOutreach(app);
    }
};
