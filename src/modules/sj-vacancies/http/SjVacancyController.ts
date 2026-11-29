import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listSjVacanciesForUser } from '../application/sjVacancyService.js';

export class SjVacancyController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            const rows = await listSjVacanciesForUser(req.userId!);
            res.status(200).json(rows);
        } catch (error) {
            handleErrors(res, error, 'Error retrieving SuperJob vacancies.');
        }
    }
}
