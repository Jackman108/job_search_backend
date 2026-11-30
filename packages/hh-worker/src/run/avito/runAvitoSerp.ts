import type { AvitoSerpParams } from '@market-hunter/contracts';
import type { BoardVacancyRepo } from '../../job/boardVacancyRepo.types.js';
import type { JobBroadcast } from '../../job/broadcast.types.js';

type ExternalRow = {
    id?: string | number;
    title?: string;
    title_vacancy?: string;
    url?: string;
    url_vacancy?: string;
    company?: string;
    title_company?: string;
    company_url?: string;
    url_company?: string;
};

type ExternalList = { objects?: ExternalRow[]; items?: ExternalRow[] };

function clampCount(n: unknown): number {
    return Math.min(50, Math.max(1, Number(n) || 10));
}

/** Synthetic rows when partner SERP URL is unset (contour smoke). */
function harnessRows(keyword: string, count: number): ExternalRow[] {
    const slug = keyword.trim().toLowerCase().replace(/\s+/g, '-') || 'job';
    const out: ExternalRow[] = [];
    for (let i = 1; i <= count; i += 1) {
        const id = `avito-harness-${slug}-${i}`;
        out.push({
            id,
            title: `${keyword} · Avito harness #${i}`,
            url: `https://www.avito.ru/moskva/vakansii/${id}`,
            company: `Avito Co ${i}`,
        });
    }
    return out;
}

/**
 * Avito SERP → avito_vacancies.
 * Prefer partner feed via AVITO_SERP_URL (JSON {objects|items}); else harness rows.
 */
export async function runAvitoSerp(
    payload: AvitoSerpParams,
    deps: { broadcast: JobBroadcast; avitoVacancyRepo: BoardVacancyRepo },
): Promise<{ upserted: number; mode: 'url' | 'harness' }> {
    const keyword = (payload.keyword || '').trim();
    if (!keyword) throw new Error('keyword required for avitoSerp');
    const count = clampCount(payload.count);
    const base = (process.env.AVITO_SERP_URL || '').trim();
    let rows: ExternalRow[];
    let mode: 'url' | 'harness';

    if (base) {
        mode = 'url';
        const qs = new URLSearchParams({ keyword, count: String(count) });
        const url = `${base}${base.includes('?') ? '&' : '?'}${qs.toString()}`;
        deps.broadcast.broadcast(`Avito SERP url keyword=${keyword}`);
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(`Avito SERP HTTP ${res.status}: ${text.slice(0, 200)}`);
        }
        const data = (await res.json()) as ExternalList;
        rows = Array.isArray(data.objects) ? data.objects : Array.isArray(data.items) ? data.items : [];
    } else {
        mode = 'harness';
        deps.broadcast.broadcast(`Avito SERP harness keyword=${keyword} count=${count}`);
        rows = harnessRows(keyword, count);
    }

    let upserted = 0;
    for (const o of rows) {
        if (o.id == null) continue;
        const id = String(o.id);
        const vacancyUrl =
            (typeof o.url_vacancy === 'string' && o.url_vacancy.trim()) ||
            (typeof o.url === 'string' && o.url.trim()) ||
            `https://www.avito.ru/vakansii/${id}`;
        await deps.avitoVacancyRepo.upsertVacancy(
            {
                id,
                title_vacancy: o.title_vacancy || o.title || null,
                url_vacancy: vacancyUrl,
                title_company: o.title_company || o.company || null,
                url_company: o.url_company || o.company_url || null,
                vacancy_status: null,
                response_date: null,
                posted_at: new Date(),
            },
            payload.userId,
        );
        upserted += 1;
    }
    deps.broadcast.broadcast(`Avito SERP mode=${mode} upserted=${upserted}`);
    return { upserted, mode };
}
