import type { BoardSite } from '@market-hunter/contracts';
import { BOARD_SITE_PRIORITY } from '@market-hunter/contracts';

export type BoardHit = { site: BoardSite; vacancyUrl: string };

const HH_RE = /^https?:\/\/(?:[\w.-]+\.)?hh\.ru\/vacancy\/\d+/i;
const SUPERJOB_RE = /^https?:\/\/(?:[\w.-]+\.)?superjob\.ru\/vacancies\/\d+/i;
const AVITO_JOB_RE = /^https?:\/\/(?:[\w.-]+\.)?avito\.ru\/(?:[\w-]+\/)?(?:vakansii|rabota)[^\s]*/i;
const JSJOB_RE = /^https?:\/\/(?:(?:[\w.-]+\.)?jsjob\.(?:ru|local|test)|localhost(?::\d+)?\/jsjob)(?:\/|\?|$)/i;

export function detectBoardUrl(url: string): BoardHit | null {
    const trimmed = (url || '').trim();
    if (!trimmed) return null;
    if (HH_RE.test(trimmed)) {
        const m = trimmed.match(HH_RE);
        return { site: 'hh', vacancyUrl: m![0] };
    }
    if (SUPERJOB_RE.test(trimmed)) {
        const m = trimmed.match(SUPERJOB_RE);
        return { site: 'superjob', vacancyUrl: m![0] };
    }
    if (AVITO_JOB_RE.test(trimmed)) {
        return { site: 'avito', vacancyUrl: trimmed.replace(/[.,;:!?]+$/, '') };
    }
    if (JSJOB_RE.test(trimmed)) {
        return { site: 'jsjob', vacancyUrl: trimmed.replace(/[.,;:!?]+$/, '') };
    }
    return null;
}

export function pickBoardFromUrls(urls: string[]): BoardHit | null {
    const found: Partial<Record<BoardSite, BoardHit>> = {};
    for (const u of urls) {
        const d = detectBoardUrl(u);
        if (d && !found[d.site]) found[d.site] = d;
    }
    for (const site of BOARD_SITE_PRIORITY) {
        if (found[site]) return found[site]!;
    }
    return null;
}

/** TG inbox apply allowlist — HH only (non-HH tokens ignored). */
export function parseEnabledBoards(raw: string | undefined): Set<BoardSite> {
    const parts = (raw || 'hh')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    if (parts.includes('hh')) return new Set<BoardSite>(['hh']);
    return new Set<BoardSite>(['hh']);
}
