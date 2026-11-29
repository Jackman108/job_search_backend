/** Mirror of contracts BoardSite — keep ingest package free of workspace dep edges. */
export type IngestBoardSite = 'hh' | 'superjob' | 'avito' | 'jsjob';

export type DetectedBoard = { site: IngestBoardSite; vacancyUrl: string };

const PRIORITY: readonly IngestBoardSite[] = ['hh', 'superjob', 'avito', 'jsjob'];

const HH_RE = /^https?:\/\/(?:[\w.-]+\.)?hh\.ru\/vacancy\/\d+/i;
const SUPERJOB_RE = /^https?:\/\/(?:[\w.-]+\.)?superjob\.ru\/vacancies\/\d+/i;
const AVITO_JOB_RE = /^https?:\/\/(?:[\w.-]+\.)?avito\.ru\/(?:[\w-]+\/)?(?:vakansii|rabota)[^\s]*/i;
const JSJOB_RE = /^https?:\/\/(?:(?:[\w.-]+\.)?jsjob\.(?:ru|local|test)|localhost(?::\d+)?\/jsjob)(?:\/|\?|$)/i;

export function detectBoardFromUrl(url: string): DetectedBoard | null {
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (HH_RE.test(trimmed)) {
        const m = trimmed.match(HH_RE);
        return { site: 'hh', vacancyUrl: m ? m[0] : trimmed };
    }
    if (SUPERJOB_RE.test(trimmed)) {
        const m = trimmed.match(SUPERJOB_RE);
        return { site: 'superjob', vacancyUrl: m ? m[0] : trimmed };
    }
    if (AVITO_JOB_RE.test(trimmed)) {
        return { site: 'avito', vacancyUrl: trimmed.replace(/[.,;:!?]+$/, '') };
    }
    if (JSJOB_RE.test(trimmed)) {
        return { site: 'jsjob', vacancyUrl: trimmed.replace(/[.,;:!?]+$/, '') };
    }
    return null;
}

/** Prefer HH → SuperJob → Avito → JS Job among message URLs. */
export function pickPrimaryBoard(urls: string[]): DetectedBoard | null {
    const found: Partial<Record<IngestBoardSite, DetectedBoard>> = {};
    for (const u of urls) {
        const d = detectBoardFromUrl(u);
        if (d && !found[d.site]) found[d.site] = d;
    }
    for (const site of PRIORITY) {
        if (found[site]) return found[site]!;
    }
    return null;
}

export function titleLooksLikeJsRole(title: string | null | undefined): boolean {
    if (!title) return false;
    return /\b(javascript|typescript|\bjs\b|\bts\b|frontend|front-end|node\.?js|react|vue|angular)\b/i.test(title);
}
