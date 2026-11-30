import type { BoardFeedbackRefreshParams } from '@market-hunter/contracts';
import type { BoardFeedbackRepo, BoardVacancySource } from '../../job/boardFeedbackRepo.types.js';
import type { JobBroadcast } from '../../job/broadcast.types.js';

type Site = 'superjob' | 'avito' | 'jsjob';

type SjMessage = {
    id?: number | string;
    id_vacancy?: number | string;
    firm_name?: string;
    position_name?: string;
    status_text?: string;
    title?: string | null;
    body?: string;
    date_sent?: number;
};

async function upsertHarness(
    site: Site,
    userId: string,
    source: BoardVacancySource,
    feedbackRepo: BoardFeedbackRepo,
): Promise<number> {
    const vacancies = await source.listForUser(userId);
    let n = 0;
    for (const v of vacancies) {
        const id = `${site}-fb-${v.id}`;
        await feedbackRepo.upsertFeedback(
            {
                id,
                vacancy_id: v.id,
                feedback_text: null,
                feedback_date: new Date(),
                response_status: 'ожидает статуса',
                title_vacancy: v.titleVacancy,
                title_company: v.titleCompany,
            },
            userId,
        );
        n += 1;
    }
    return n;
}

/** SuperJob messages/list when OAuth access token set; else harness from sj_vacancies. */
export async function runSjFeedbackRefresh(
    payload: BoardFeedbackRefreshParams,
    deps: {
        broadcast: JobBroadcast;
        feedbackRepo: BoardFeedbackRepo;
        vacancySource: BoardVacancySource;
    },
): Promise<{ upserted: number; mode: 'api' | 'harness' }> {
    const appId = (process.env.SUPERJOB_TOKEN || '').trim();
    const access = (process.env.SUPERJOB_ACCESS_TOKEN || '').trim();
    if (appId && access) {
        deps.broadcast.broadcast('SuperJob feedback refresh via messages/list');
        const res = await fetch('https://api.superjob.ru/2.0/messages/list/', {
            headers: {
                'X-Api-App-Id': appId,
                Authorization: `Bearer ${access}`,
                Accept: 'application/json',
            },
        });
        if (!res.ok) {
            const text = await res.text().catch(() => '');
            throw new Error(`SuperJob feedback HTTP ${res.status}: ${text.slice(0, 200)}`);
        }
        const data = (await res.json()) as { objects?: SjMessage[] };
        const objects = Array.isArray(data.objects) ? data.objects : [];
        let upserted = 0;
        for (const o of objects) {
            const vacancyId = o.id_vacancy != null ? String(o.id_vacancy) : '';
            if (!vacancyId) continue;
            const id = o.id != null ? String(o.id) : `sj-msg-${vacancyId}`;
            const when =
                typeof o.date_sent === 'number' && Number.isFinite(o.date_sent)
                    ? new Date(o.date_sent * 1000)
                    : new Date();
            await deps.feedbackRepo.upsertFeedback(
                {
                    id,
                    vacancy_id: vacancyId,
                    feedback_text: o.body || o.title || null,
                    feedback_date: when,
                    response_status: o.status_text || null,
                    title_vacancy: o.position_name || null,
                    title_company: o.firm_name || null,
                },
                payload.userId,
            );
            upserted += 1;
        }
        deps.broadcast.broadcast(`SuperJob feedback api upserted=${upserted}`);
        return { upserted, mode: 'api' };
    }
    deps.broadcast.broadcast('SuperJob feedback harness (set SUPERJOB_ACCESS_TOKEN for API)');
    const upserted = await upsertHarness('superjob', payload.userId, deps.vacancySource, deps.feedbackRepo);
    deps.broadcast.broadcast(`SuperJob feedback harness upserted=${upserted}`);
    return { upserted, mode: 'harness' };
}

export async function runAvitoFeedbackRefresh(
    payload: BoardFeedbackRefreshParams,
    deps: {
        broadcast: JobBroadcast;
        feedbackRepo: BoardFeedbackRepo;
        vacancySource: BoardVacancySource;
    },
): Promise<{ upserted: number; mode: 'harness' }> {
    deps.broadcast.broadcast('Avito feedback harness refresh');
    const upserted = await upsertHarness('avito', payload.userId, deps.vacancySource, deps.feedbackRepo);
    deps.broadcast.broadcast(`Avito feedback harness upserted=${upserted}`);
    return { upserted, mode: 'harness' };
}

export async function runJsJobFeedbackRefresh(
    payload: BoardFeedbackRefreshParams,
    deps: {
        broadcast: JobBroadcast;
        feedbackRepo: BoardFeedbackRepo;
        vacancySource: BoardVacancySource;
    },
): Promise<{ upserted: number; mode: 'harness' }> {
    deps.broadcast.broadcast('JS Job feedback refresh from vacancies (no candidate inbox API)');
    const upserted = await upsertHarness('jsjob', payload.userId, deps.vacancySource, deps.feedbackRepo);
    deps.broadcast.broadcast(`JS Job feedback upserted=${upserted}`);
    return { upserted, mode: 'harness' };
}
