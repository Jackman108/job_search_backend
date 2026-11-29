import { detectBoardUrl } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteApplyContext, SiteApplyResult } from '../../domain/siteApplyAdapter.js';
import { enqueueTgSiteApplyJob } from '../enqueueTgSiteApplyJob.js';

export const jsjobAdapter: SiteApplyAdapter = {
    site: 'jsjob',
    detect(url) {
        const hit = detectBoardUrl(url);
        return hit?.site === 'jsjob' ? hit : null;
    },
    async apply(ctx: SiteApplyContext): Promise<SiteApplyResult> {
        const { jobId } = enqueueTgSiteApplyJob({
            userId: ctx.userId,
            site: 'jsjob',
            vacancyUrl: ctx.vacancyUrl,
            title: ctx.title || undefined,
            message: ctx.message,
            testHarness: true,
        });
        return { ok: true, jobId, site: 'jsjob' };
    },
};
