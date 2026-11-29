import { Response } from 'express';
import { AuthenticatedRequest } from '../../../interface/index.js';
import { handleErrors } from '@middlewares';
import { enqueueTgIngestJob } from '../application/tgJobService.js';

export class TgJobController {
    async startIngest(req: AuthenticatedRequest, res: Response) {
        try {
            const { jobId } = enqueueTgIngestJob(req.userId!);
            res.status(202).json({ message: 'TG ingest queued.', jobId, mode: 'queue' });
        } catch (error) {
            handleErrors(res, error, 'TG ingest enqueue error.');
        }
    }
}
