import { enqueueApply, resolveHhApplyCredentials } from '../../../hh-jobs/index.js';
import { getVacancySubmitByUserId, upsertVacancyAuthCredentials } from '../../../search-profile/index.js';
import { detectBoardUrl } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteApplyContext, SiteApplyResult } from '../../domain/siteApplyAdapter.js';

export const hhAdapter: SiteApplyAdapter = {
    site: 'hh',
    detect(url) {
        const hit = detectBoardUrl(url);
        return hit?.site === 'hh' ? hit : null;
    },
    async apply(ctx: SiteApplyContext): Promise<SiteApplyResult> {
        const creds = await resolveHhApplyCredentials(ctx.userId, ctx.email, ctx.password);
        if (!creds) {
            return {
                ok: false,
                status: 400,
                code: 'HH_CREDS_MISSING',
                message: 'HH credentials missing — save on «Отправка заявок» or pass email/password.',
            };
        }
        const submits = await getVacancySubmitByUserId(ctx.userId);
        const submit = submits[0];
        const position =
            (typeof ctx.position === 'string' && ctx.position.trim()) || submit?.position || ctx.title || 'Специалист';
        const message = (typeof ctx.message === 'string' && ctx.message.trim()) || submit?.message || 'Здравствуйте!';
        await upsertVacancyAuthCredentials(ctx.userId, creds.email, creds.password);
        const { jobId } = enqueueApply(
            {
                userId: ctx.userId,
                email: creds.email,
                password: '',
                position,
                message,
                vacancyUrl: ctx.vacancyUrl,
                applyCap: typeof ctx.applyCap === 'number' && ctx.applyCap > 0 ? Math.floor(ctx.applyCap) : 1,
            },
            { source: 'telegram' },
        );
        return { ok: true, jobId, site: 'hh' };
    },
};
