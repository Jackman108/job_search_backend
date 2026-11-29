import { detectBoardUrl } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteApplyContext, SiteApplyResult } from '../../domain/siteApplyAdapter.js';
import { enqueueTgSiteApplyJob } from '../enqueueTgSiteApplyJob.js';

export const avitoAdapter: SiteApplyAdapter = {
    site: 'avito',
    detect(url) {
        const hit = detectBoardUrl(url);
        return hit?.site === 'avito' ? hit : null;
    },
    async apply(ctx: SiteApplyContext): Promise<SiteApplyResult> {
        const { jobId } = enqueueTgSiteApplyJob({
            userId: ctx.userId,
            site: 'avito',
            vacancyUrl: ctx.vacancyUrl,
            title: ctx.title || undefined,
            message: ctx.message,
        });
        return { ok: true, jobId, site: 'avito' };
    },
};
