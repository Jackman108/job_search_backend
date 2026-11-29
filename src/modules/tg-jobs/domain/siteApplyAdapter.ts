import type { BoardSite } from '@market-hunter/contracts';

export type SiteDetectHit = { site: BoardSite; vacancyUrl: string };

export type SiteApplyContext = {
    userId: string;
    vacancyUrl: string;
    title?: string | null;
    message?: string;
    email?: string;
    password?: string;
    position?: string;
    applyCap?: number;
};

export type SiteApplyOk = { ok: true; jobId: string; site: BoardSite };
export type SiteApplyErr = { ok: false; status: number; code?: string; message: string };
export type SiteApplyResult = SiteApplyOk | SiteApplyErr;

/** P2 port: detect(url) → apply(ctx). */
export type SiteApplyAdapter = {
    readonly site: BoardSite;
    detect(url: string): SiteDetectHit | null;
    apply(ctx: SiteApplyContext): Promise<SiteApplyResult>;
};
