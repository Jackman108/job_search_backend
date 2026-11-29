import express from 'express';
import { registerRoute } from '@middlewares';
import { AvitoFeedbackController } from './AvitoFeedbackController.js';

export function registerAvitoFeedbackRoutes(app: express.Application): void {
    registerRoute(app, 'get', '/avito/feedback', AvitoFeedbackController, 'list');
}
