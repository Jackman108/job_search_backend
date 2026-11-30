import type { JsJobSerpParams } from '@market-hunter/contracts';
import type { BoardVacancyRepo } from '../../job/boardVacancyRepo.types.js';
import type { JobBroadcast } from '../../job/broadcast.types.js';

function clampCount(n: unknown): number {
    return Math.min(50, Math.max(1, Number(n) || 10));
}

/**
 * JS Job harness SERP → jsjob_vacancies (no external HTTP).
 * Optional JSJOB_SERP_URL can supply JSON {objects|items} later.
 */
export async function runJsJobSerp(
    payload: JsJobSerpParams,
    deps: { broadcast: JobBroadcast; jsjobVacancyRepo: BoardVacancyRepo },
): Promise<{ upserted: number; mode: 'url' | 'harness' }> {
    const keyword = (payload.keyword || '').trim();
    if (!keyword) throw new Error('keyword required for jsjobSerp');
    const count = clampCount(payload.count);
    const base = (process.env.JSJOB_SERP_URL || '').trim();
    let mode: 'url' | 'harness' = 'harness';
    const rows: { id: string; title: string; url: string; company: string }[] = [];

    if (base) {
        mode = 'url';
        const qs = new URLSearchParams({ keyword, count: String(count) });
        const url = `${base}${base.includes('?') ? '&' : '?'}${qs.toString()}`;
        deps.broadcast.broadcast(`JS Job SERP url keyword=${keyword}`);
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(`JS Job SERP HTTP ${res.status}: ${text.slice(0, 200)}`);
        }
        const data = (await res.json()) as { objects?: unknown[]; items?: unknown[] };
        const list = Array.isArray(data.objects) ? data.objects : Array.isArray(data.items) ? data.items : [];
        for (const raw of list) {
            const o = raw as Record<string, unknown>;
            if (o.id == null) continue;
            const id = String(o.id);
            rows.push({
                id,
                title: String(o.title_vacancy || o.title || keyword),
                url: String(o.url_vacancy || o.url || `https://jsjob.test/vacancy/${id}`),
                company: String(o.title_company || o.company || 'JS Job Co'),
            });
        }
    } else {
        deps.broadcast.broadcast(`JS Job SERP harness keyword=${keyword} count=${count}`);
        const slug = keyword.toLowerCase().replace(/\s+/g, '-') || 'js';
        for (let i = 1; i <= count; i += 1) {
            const id = `jsjob-harness-${slug}-${i}`;
            rows.push({
                id,
                title: `${keyword} · JS Job harness #${i}`,
                url: `https://jsjob.test/vacancy/${id}`,
                company: `JS Co ${i}`,
            });
        }
    }

    let upserted = 0;
    for (const o of rows) {
        await deps.jsjobVacancyRepo.upsertVacancy(
            {
                id: o.id,
                title_vacancy: o.title,
                url_vacancy: o.url,
                title_company: o.company,
                url_company: null,
                vacancy_status: null,
                response_date: null,
                posted_at: new Date(),
            },
            payload.userId,
        );
        upserted += 1;
    }
    deps.broadcast.broadcast(`JS Job SERP mode=${mode} upserted=${upserted}`);
    return { upserted, mode };
}
