import { Response } from 'express';
import { AuthenticatedRequest } from '../../../interface/index.js';
import { handleErrors } from '@middlewares';
import { enqueueTgApply, type TgApplyBody } from '../application/tgApplyService.js';
import { enqueueTgIngestJob } from '../application/tgJobService.js';
import { enqueueTgFeedbackRefresh, type TgRefreshFeedbackBody } from '../application/tgRefreshFeedbackService.js';

export class TgJobController {
    async startIngest(req: AuthenticatedRequest, res: Response) {
        try {
            const { jobId } = enqueueTgIngestJob(req.userId!);
            res.status(202).json({ message: 'TG ingest queued.', jobId, mode: 'queue' });
        } catch (error) {
            handleErrors(res, error, 'TG ingest enqueue error.');
        }
    }

    async applyFromTg(req: AuthenticatedRequest, res: Response) {
        try {
            const result = await enqueueTgApply(req.userId!, (req.body || {}) as TgApplyBody);
            if (!result.ok) {
                res.status(result.status).json({
                    code: 'code' in result ? result.code : undefined,
                    message: result.message,
                });
                return;
            }
            res.status(202).json({
                message: `TG→${result.site} apply queued (detached worker).`,
                jobId: result.jobId,
                mode: 'queue',
                source: 'telegram',
                site: result.site,
            });
        } catch (error) {
            handleErrors(res, error, 'TG apply enqueue error.');
        }
    }

    async refreshFeedback(req: AuthenticatedRequest, res: Response) {
        try {
            const result = await enqueueTgFeedbackRefresh(req.userId!, (req.body || {}) as TgRefreshFeedbackBody);
            if (!result.ok) {
                res.status(result.status).json({
                    code: result.code,
                    message: result.message,
                });
                return;
            }
            res.status(202).json({
                message: 'HH feedback refresh queued from TG (detached worker).',
                jobId: result.jobId,
                mode: 'queue',
            });
        } catch (error) {
            handleErrors(res, error, 'TG feedback refresh enqueue error.');
        }
    }
}
