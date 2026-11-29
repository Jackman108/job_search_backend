import { Response } from 'express';
import { AuthenticatedRequest } from '../../../interface/index.js';
import { handleErrors } from '@middlewares';
import { approveDraft, createDrafts, listDrafts, sendDraft } from '../application/tgOutreachService.js';

export class TgOutreachController {
    async list(req: AuthenticatedRequest, res: Response) {
        try {
            const rawLimit = req.query.limit;
            const limit = rawLimit != null ? Number(rawLimit) : undefined;
            const status = typeof req.query.status === 'string' ? req.query.status : undefined;
            const items = await listDrafts(req.userId!, {
                status,
                limit: Number.isFinite(limit) ? limit : undefined,
            });
            res.status(200).json(items);
        } catch (error) {
            handleErrors(res, error, 'Error listing TG outreach drafts.');
        }
    }

    async create(req: AuthenticatedRequest, res: Response) {
        try {
            const result = await createDrafts(
                req.userId!,
                (req.body || {}) as {
                    messageIds?: Array<string | number>;
                    limit?: number;
                },
            );
            if (!result.ok) {
                res.status(result.status).json({ code: result.code, message: result.message });
                return;
            }
            res.status(201).json({
                message: 'Outreach drafts created.',
                created: result.created,
                skipped: result.skipped,
            });
        } catch (error) {
            handleErrors(res, error, 'Error creating TG outreach drafts.');
        }
    }

    async approve(req: AuthenticatedRequest, res: Response) {
        try {
            const id = String(req.params.id || '');
            const result = await approveDraft(req.userId!, id);
            if (!result.ok) {
                res.status(result.status).json({ code: result.code, message: result.message });
                return;
            }
            res.status(200).json({ message: 'Draft approved.', draft: result.draft });
        } catch (error) {
            handleErrors(res, error, 'Error approving TG outreach draft.');
        }
    }

    async send(req: AuthenticatedRequest, res: Response) {
        try {
            const id = String(req.params.id || '');
            const result = await sendDraft(req.userId!, id);
            if (!result.ok) {
                res.status(result.status).json({ code: result.code, message: result.message });
                return;
            }
            res.status(200).json({
                message: `Outreach marked sent (${result.mode}).`,
                draft: result.draft,
                mailtoUrl: result.mailtoUrl,
                mode: result.mode,
            });
        } catch (error) {
            handleErrors(res, error, 'Error sending TG outreach draft.');
        }
    }
}
