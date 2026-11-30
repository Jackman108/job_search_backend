import express from 'express';
import { registerRoute } from '@middlewares';
import { JsJobFeedbackController } from './JsJobFeedbackController.js';

export function registerJsJobFeedbackRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/jsjob/feedback', JsJobFeedbackController, 'list');
}
