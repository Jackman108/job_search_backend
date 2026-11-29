import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listJsJobFeedbacksForUser } from '../application/jsjobFeedbackService.js';

export class JsJobFeedbackController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            res.status(200).json(await listJsJobFeedbacksForUser(req.userId!));
        } catch (error) {
            handleErrors(res, error, 'Error retrieving JS Job feedback.');
        }
    }
}
