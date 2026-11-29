import { detectBoardUrl } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteApplyContext, SiteApplyResult } from '../../domain/siteApplyAdapter.js';
import { enqueueTgSiteApplyJob } from '../enqueueTgSiteApplyJob.js';

export const superjobAdapter: SiteApplyAdapter = {
    site: 'superjob',
    detect(url) {
        const hit = detectBoardUrl(url);
        return hit?.site === 'superjob' ? hit : null;
    },
    async apply(ctx: SiteApplyContext): Promise<SiteApplyResult> {
        const { jobId } = enqueueTgSiteApplyJob({
            userId: ctx.userId,
            site: 'superjob',
            vacancyUrl: ctx.vacancyUrl,
            title: ctx.title || undefined,
            message: ctx.message,
        });
        return { ok: true, jobId, site: 'superjob' };
    },
};
