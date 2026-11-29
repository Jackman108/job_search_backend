import { Response } from 'express';
import { AuthenticatedRequest } from '../../../interface/index.js';
import { handleErrors } from '@middlewares';
import { listTgInbox } from '../application/tgInboxService.js';

export class TgInboxController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            const raw = req.query.limit;
            const limit = raw != null ? Number(raw) : undefined;
            const items = await listTgInbox(Number.isFinite(limit) ? limit : undefined);
            res.status(200).json(items);
        } catch (error) {
            handleErrors(res, error, 'Error listing TG inbox.');
        }
    }
}
