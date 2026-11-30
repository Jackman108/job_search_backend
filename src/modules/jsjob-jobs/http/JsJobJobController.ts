import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import {
    enqueueJsJobApplyJob,
    enqueueJsJobFeedbackRefreshJob,
    enqueueJsJobSerpJob,
} from '../application/jsjobJobService.js';

export class JsJobJobController {
    async startSerp(req: AuthenticatedRequest, res: Response) {
        try {
            const body = (req.body || {}) as { keyword?: string; count?: number };
            const keyword = typeof body.keyword === 'string' ? body.keyword.trim() : '';
            if (!keyword) {
                res.status(400).json({ message: 'keyword required' });
                return;
            }
            const { jobId } = enqueueJsJobSerpJob({
                userId: req.userId!,
                keyword,
                count: body.count,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'JS Job SERP queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'JS Job SERP enqueue error.');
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
            const { jobId } = enqueueJsJobApplyJob({
                userId: req.userId!,
                vacancyUrl,
                title: typeof body.title === 'string' ? body.title : undefined,
                message: typeof body.message === 'string' ? body.message : undefined,
            });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'JS Job apply queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'JS Job apply enqueue error.');
        }
    }

    async refreshFeedback(req: AuthenticatedRequest, res: Response) {
        try {
            const { jobId } = enqueueJsJobFeedbackRefreshJob({ userId: req.userId! });
            res.status(202).json({
                jobId,
                mode: 'queue',
                message: 'JS Job feedback refresh queued (detached worker).',
            });
        } catch (error) {
            handleErrors(res, error, 'JS Job feedback refresh enqueue error.');
        }
    }
}
