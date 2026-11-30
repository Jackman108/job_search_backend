import type { JsJobSerpParams } from '@market-hunter/contracts';
import type { BoardVacancyRepo } from '../../job/boardVacancyRepo.types.js';
import type { JobBroadcast } from '../../job/broadcast.types.js';
import { postsToJsJobRows, scrapeJsJobChannel } from './jsjobFromChannel.js';

function clampCount(n: unknown): number {
    return Math.min(50, Math.max(1, Number(n) || 10));
}

type Mode = 'channel' | 'url' | 'harness';

function resolveMode(): Mode {
    const explicit = (process.env.JSJOB_SERP_MODE || '').trim().toLowerCase();
    if (explicit === 'harness' || explicit === 'url' || explicit === 'channel') return explicit;
    if ((process.env.JSJOB_SERP_URL || '').trim()) return 'url';
    return 'channel';
}

/**
 * JS Job SERP → jsjob_vacancies.
 * Default: public TG channel @jsjobru (see docs/JSJOB-APPLY.md).
 */
export async function runJsJobSerp(
    payload: JsJobSerpParams,
    deps: { broadcast: JobBroadcast; jsjobVacancyRepo: BoardVacancyRepo },
): Promise<{ upserted: number; mode: Mode }> {
    const keyword = (payload.keyword || '').trim();
    if (!keyword) throw new Error('keyword required for jsjobSerp');
    const count = clampCount(payload.count);
    const mode = resolveMode();
    const rows: { id: string; title: string; url: string; company: string; postedAt: Date | null }[] = [];

    if (mode === 'url') {
        const base = (process.env.JSJOB_SERP_URL || '').trim();
        if (!base) throw new Error('JSJOB_SERP_URL required when JSJOB_SERP_MODE=url');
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
                url: String(o.url_vacancy || o.url || `https://jsjob.ru/`),
                company: String(o.title_company || o.company || 'JS Job'),
                postedAt: null,
            });
        }
    } else if (mode === 'channel') {
        const channel = (process.env.JSJOB_CHANNEL || 'jsjobru').replace(/^@/, '').trim() || 'jsjobru';
        const lookback = Math.min(30, Math.max(1, Number(process.env.JSJOB_LOOKBACK_DAYS) || 7));
        deps.broadcast.broadcast(`JS Job SERP channel=@${channel} keyword=${keyword} days=${lookback}`);
        const posts = await scrapeJsJobChannel(channel, lookback);
        const mapped = postsToJsJobRows(posts, keyword, channel).slice(0, count);
        for (const r of mapped) {
            rows.push({
                id: r.id,
                title: r.title,
                url: r.url,
                company: r.company,
                postedAt: r.postedAt,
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
                postedAt: new Date(),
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
                posted_at: o.postedAt,
            },
            payload.userId,
        );
        upserted += 1;
    }
    deps.broadcast.broadcast(`JS Job SERP mode=${mode} upserted=${upserted}`);
    return { upserted, mode };
}
