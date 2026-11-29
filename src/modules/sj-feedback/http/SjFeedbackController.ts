import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listSjFeedbacksForUser } from '../application/sjFeedbackService.js';

export class SjFeedbackController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            const rows = await listSjFeedbacksForUser(req.userId!);
            res.status(200).json(rows);
        } catch (error) {
            handleErrors(res, error, 'Error retrieving SuperJob feedback.');
        }
    }
}
