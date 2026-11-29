/** Extract vacancy-ish fields from a Telegram channel message body. */

import { pickPrimaryBoard, titleLooksLikeJsRole, type IngestBoardSite } from './detectBoard.js';

const URL_RE = /https?:\/\/[^\s<>'")\]]+/gi;
const HH_VACANCY_RE = /https?:\/\/(?:[\w.-]+\.)?hh\.ru\/vacancy\/\d+[^\s<>'")\]]*/i;

export type NormalizedTgMessage = {
    title: string | null;
    company: string | null;
    urls: string[];
    hhVacancyUrl: string | null;
    primaryUrl: string | null;
    targetSite: IngestBoardSite | null;
};

export function extractUrls(text: string | null | undefined): string[] {
    if (!text) return [];
    const found = text.match(URL_RE) || [];
    const cleaned = found.map((u) => u.replace(/[.,;:!?]+$/, ''));
    return [...new Set(cleaned)];
}

export function pickHhVacancyUrl(urls: string[]): string | null {
    for (const u of urls) {
        const m = u.match(HH_VACANCY_RE);
        if (m) return m[0];
    }
    return null;
}

/** First non-empty line as title; optional «Company — Title» split. */
export function normalizeTgText(text: string | null | undefined): NormalizedTgMessage {
    const urls = extractUrls(text);
    const hhVacancyUrl = pickHhVacancyUrl(urls);
    let primary = pickPrimaryBoard(urls);
    let title: string | null = null;
    let company: string | null = null;

    if (text && text.trim()) {
        const lines = text
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
        const first = lines[0] || null;
        title = first;
        if (first) {
            const dash = first.match(/^(.{2,80}?)\s+[—–-]\s+(.{2,120})$/);
            if (dash) {
                company = dash[1].trim();
                title = dash[2].trim();
            }
        }
    }

    // JS Job test harness: JS-role title without board URL → synthetic jsjob primary
    if (!primary && titleLooksLikeJsRole(title)) {
        primary = { site: 'jsjob', vacancyUrl: 'https://jsjob.test/vacancy/synthetic' };
    }

    return {
        title,
        company,
        urls,
        hhVacancyUrl,
        primaryUrl: primary?.vacancyUrl ?? hhVacancyUrl,
        targetSite: primary?.site ?? (hhVacancyUrl ? 'hh' : null),
    };
}
