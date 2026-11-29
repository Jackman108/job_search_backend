import type { BoardSite } from '@market-hunter/contracts';
import { detectBoardUrl } from '../../domain/boardUrl.js';
import type { SiteApplyAdapter, SiteDetectHit } from '../../domain/siteApplyAdapter.js';
import { hhAdapter } from './hhAdapter.js';

/** TG apply adapters — HH only (multi-site TG apply rolled back). */
const ALL: SiteApplyAdapter[] = [hhAdapter];

export function getSiteAdapter(site: BoardSite): SiteApplyAdapter | undefined {
    return ALL.find((a) => a.site === site);
}

export function detectSite(url: string): SiteDetectHit | null {
    return detectBoardUrl(url);
}

export function resolveEnabledAdapter(url: string): SiteApplyAdapter | null {
    const hit = detectSite(url);
    if (!hit || hit.site !== 'hh') return null;
    return hhAdapter;
}

export { ALL as siteAdapters };
