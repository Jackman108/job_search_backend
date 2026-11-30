import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listAvitoFeedbacksForUser } from '../application/avitoFeedbackService.js';

export class AvitoFeedbackController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            res.status(200).json(await listAvitoFeedbacksForUser(req.userId!));
        } catch (error) {
            handleErrors(res, error, 'Error retrieving Avito feedback.');
        }
    }
}
