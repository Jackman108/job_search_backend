import type { SjSerpParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';
import type { SjVacancyRepo } from '../../job/sjVacancyRepo.types.js';

type SjApiObject = {
    id?: number | string;
    profession?: string;
    firm_name?: string;
    link?: string;
    client?: { title?: string; link?: string };
    date_published?: number;
};

type SjApiList = {
    objects?: SjApiObject[];
};

/**
 * SuperJob vacancies search → upsert into sj_vacancies.
 * @see https://api.superjob.ru/2.0/vacancies/
 */
export async function runSjSerp(
    payload: SjSerpParams,
    deps: { broadcast: JobBroadcast; sjVacancyRepo: SjVacancyRepo },
): Promise<{ upserted: number }> {
    const token = (process.env.SUPERJOB_TOKEN || '').trim();
    if (!token) {
        throw new Error('SUPERJOB_TOKEN missing — set env for SuperJob SERP');
    }
    const keyword = (payload.keyword || '').trim();
    if (!keyword) throw new Error('keyword required for sjSerp');

    const count = Math.min(100, Math.max(1, Number(payload.count) || 20));
    const page = Math.max(0, Number(payload.page) || 0);
    const qs = new URLSearchParams({
        keyword,
        count: String(count),
        page: String(page),
    });
    const url = `https://api.superjob.ru/2.0/vacancies/?${qs.toString()}`;
    deps.broadcast.broadcast(`SuperJob SERP keyword=${keyword} page=${page}`);

    const res = await fetch(url, {
        headers: {
            'X-Api-App-Id': token,
            Accept: 'application/json',
        },
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`SuperJob SERP HTTP ${res.status}: ${text.slice(0, 200)}`);
    }
    const data = (await res.json()) as SjApiList;
    const objects = Array.isArray(data.objects) ? data.objects : [];
    let upserted = 0;
    for (const o of objects) {
        if (o.id == null) continue;
        const id = String(o.id);
        const vacancyUrl =
            (typeof o.link === 'string' && o.link.trim()) || `https://www.superjob.ru/vacancies/${id}.html`;
        const postedAt =
            typeof o.date_published === 'number' && Number.isFinite(o.date_published)
                ? new Date(o.date_published * 1000)
                : null;
        await deps.sjVacancyRepo.upsertVacancy(
            {
                id,
                title_vacancy: o.profession || null,
                url_vacancy: vacancyUrl,
                title_company: o.firm_name || o.client?.title || null,
                url_company: o.client?.link || null,
                vacancy_status: null,
                response_date: null,
                posted_at: postedAt,
            },
            payload.userId,
        );
        upserted += 1;
    }
    deps.broadcast.broadcast(`SuperJob SERP upserted=${upserted}`);
    return { upserted };
}
