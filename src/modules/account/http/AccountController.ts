import { Response } from 'express';
import type { AuthenticatedRequest } from '../../../interface/index.js';
import { handleErrors } from '@middlewares';
import { deleteAccount } from '../application/deleteAccountService.js';
import { exportAccount } from '../application/exportAccountService.js';

export class AccountController {
    async export(req: AuthenticatedRequest, res: Response) {
        try {
            const body = await exportAccount(req.userId!);
            res.setHeader('Content-Disposition', 'attachment; filename="market-hunter-export.json"');
            res.status(200).json(body);
        } catch (error) {
            handleErrors(res, error, 'Error exporting account data.');
        }
    }

    async destroy(req: AuthenticatedRequest, res: Response) {
        try {
            const result = await deleteAccount(req.userId!);
            res.status(200).json(result);
        } catch (error) {
            handleErrors(res, error, 'Error deleting account.');
        }
    }
}
