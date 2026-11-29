import { Response } from 'express';
import { handleErrors } from '@middlewares';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { listAvitoVacanciesForUser } from '../application/avitoVacancyService.js';

export class AvitoVacancyController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            res.status(200).json(await listAvitoVacanciesForUser(req.userId!));
        } catch (error) {
            handleErrors(res, error, 'Error retrieving Avito vacancies.');
        }
    }
}
