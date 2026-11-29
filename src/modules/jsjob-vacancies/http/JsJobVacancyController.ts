import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listJsJobVacanciesForUser } from '../application/jsjobVacancyService.js';

export class JsJobVacancyController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            res.status(200).json(await listJsJobVacanciesForUser(req.userId!));
        } catch (error) {
            handleErrors(res, error, 'Error retrieving JS Job vacancies.');
        }
    }
}
