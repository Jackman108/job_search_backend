import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { enqueueSjApplyJob, enqueueSjFeedbackRefreshJob, enqueueSjSerpJob } from '../application/sjJobService.js';

export class SjJobController {
    async startSerp(req: AuthenticatedRequest, res: Response) {
        try {
            const body = (req.body || {}) as { keyword?: string; count?: number; page?: number };
            const keyword = typeof body.keyword === 'string' ? body.keyword.trim() : '';
            if (!keyword) {
                res.status(400).json({ message: 'keyword required' });
                return;
            }
            const { jobId } = enqueueSjSerpJob({
                userId: req.userId!,
                keyword,
                count: body.count,
                page: body.page,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'SuperJob SERP queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'SuperJob SERP enqueue error.');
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
            const { jobId } = enqueueSjApplyJob({
                userId: req.userId!,
                vacancyUrl,
                title: typeof body.title === 'string' ? body.title : undefined,
                message: typeof body.message === 'string' ? body.message : undefined,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'SuperJob apply queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'SuperJob apply enqueue error.');
        }
    }

    async refreshFeedback(req: AuthenticatedRequest, res: Response) {
        try {
            const { jobId } = enqueueSjFeedbackRefreshJob({ userId: req.userId! });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'SuperJob feedback refresh queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'SuperJob feedback refresh enqueue error.');
        }
    }
}
