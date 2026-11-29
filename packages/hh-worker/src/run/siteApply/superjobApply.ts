import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';

const ID_RE = /superjob\.ru\/vacancies\/(\d+)/i;

/**
 * SuperJob — prefer official API when SUPERJOB_TOKEN (+ resume id) set.
 * @see https://api.superjob.ru/
 */
export async function applySuperJob(payload: TgSiteApplyParams, broadcast: JobBroadcast): Promise<void> {
    const m = payload.vacancyUrl.match(ID_RE);
    if (!m) throw new Error('SuperJob vacancy id not found in URL');
    const vacancyId = m[1];
    const token = (process.env.SUPERJOB_TOKEN || '').trim();
    const resumeId = (process.env.SUPERJOB_RESUME_ID || '').trim();

    if (!token || !resumeId) {
        throw new Error(
            'SUPERJOB_CREDS_MISSING: set SUPERJOB_TOKEN and SUPERJOB_RESUME_ID for API apply (partner ToS).',
        );
    }

    const comment = (payload.message || payload.title || 'Здравствуйте!').slice(0, 2000);
    const url = `https://api.superjob.ru/2.0/send_cv_on_vacancy/`;
    const body = new URLSearchParams({
        vacancy_id: vacancyId,
        resume_id: resumeId,
        comment,
    });
    broadcast.broadcast(`SuperJob API apply vacancy=${vacancyId}`);
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'X-Api-App-Id': token,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`SuperJob API ${res.status}: ${text.slice(0, 200)}`);
    }
    broadcast.broadcast(`SuperJob apply ok vacancy=${vacancyId}`);
}
