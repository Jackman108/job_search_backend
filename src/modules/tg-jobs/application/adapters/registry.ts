import type { BoardSite } from '@market-hunter/contracts';
import { detectBoardUrl, parseEnabledBoards } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteDetectHit } from '../../domain/siteApplyAdapter.js';
import { avitoAdapter } from './avitoAdapter.js';
import { hhAdapter } from './hhAdapter.js';
import { jsjobAdapter } from './jsjobAdapter.js';
import { superjobAdapter } from './superjobAdapter.js';

const ALL: SiteApplyAdapter[] = [hhAdapter, superjobAdapter, avitoAdapter, jsjobAdapter];

export function getSiteAdapter(site: BoardSite): SiteApplyAdapter | undefined {
    return ALL.find((a) => a.site === site);
}

export function detectSite(url: string): SiteDetectHit | null {
    return detectBoardUrl(url);
}

export function resolveEnabledAdapter(url: string): SiteApplyAdapter | null {
    const hit = detectSite(url);
    if (!hit) return null;
    const enabled = parseEnabledBoards(process.env.TG_APPLY_BOARDS);
    if (!enabled.has(hit.site)) return null;
    return getSiteAdapter(hit.site) || null;
}

export { ALL as siteAdapters };
