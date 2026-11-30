import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import {
    enqueueAvitoApplyJob,
    enqueueAvitoFeedbackRefreshJob,
    enqueueAvitoSerpJob,
} from '../application/avitoJobService.js';

export class AvitoJobController {
    async startSerp(req: AuthenticatedRequest, res: Response) {
        try {
            const body = (req.body || {}) as { keyword?: string; count?: number };
            const keyword = typeof body.keyword === 'string' ? body.keyword.trim() : '';
            if (!keyword) {
                res.status(400).json({ message: 'keyword required' });
                return;
            }
            const { jobId } = enqueueAvitoSerpJob({
                userId: req.userId!,
                keyword,
                count: body.count,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'Avito SERP queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'Avito SERP enqueue error.');
        }
    }

    async startApply(req: AuthenticatedRequest, res: Response) {
        try {
            const body = (req.body || {}) as {
                vacancyUrl?: string;
                title?: string;
                message?: string;
            };
            const vacancyUrl = typeof body.vacancyUrl === 'string' ? body.vacancyUrl.trim() : '';
            if (!vacancyUrl) {
                res.status(400).json({ message: 'vacancyUrl required' });
                return;
            }
            const { jobId } = enqueueAvitoApplyJob({
                userId: req.userId!,
                vacancyUrl,
                title: typeof body.title === 'string' ? body.title : undefined,
                message: typeof body.message === 'string' ? body.message : undefined,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'Avito apply queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'Avito apply enqueue error.');
        }
    }

    async refreshFeedback(req: AuthenticatedRequest, res: Response) {
        try {
            const { jobId } = enqueueAvitoFeedbackRefreshJob({ userId: req.userId! });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'Avito feedback refresh queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'Avito feedback refresh enqueue error.');
        }
    }
}
