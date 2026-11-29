import { executeQuery } from '../../../utils/queryHelpers.js';
import { getVacancySubmitByUserId } from '../../search-profile/index.js';
import { enqueueApply, resolveHhApplyCredentials } from '../../hh-jobs/index.js';
import { upsertVacancyAuthCredentials } from '../../search-profile/index.js';
import { isHhVacancyUrl, normalizeHhVacancyUrl } from '../domain/hhVacancyUrl.js';

export type TgApplyBody = {
    tgMessageId?: string | number;
    hhVacancyUrl?: string;
    email?: string;
    password?: string;
    position?: string;
    message?: string;
    applyCap?: number;
};

type MsgRow = {
    id: string;
    hh_vacancy_url: string | null;
    title: string | null;
};

async function resolveUrlFromMessage(tgMessageId: string | number): Promise<MsgRow | null> {
    const rows = await executeQuery<MsgRow>(
        `SELECT id::text AS id, hh_vacancy_url, title FROM tg_message WHERE id = $1 LIMIT 1`,
        [tgMessageId],
    );
    return rows[0] || null;
}

/**
 * Queue HH apply for a TG inbox row (or raw HH vacancy URL).
 * Uses saved vacancy_auth / vacancy_submit when body omits credentials/copy.
 */
export async function enqueueTgHhApply(
    userId: string,
    body: TgApplyBody,
): Promise<{ ok: true; jobId: string } | { ok: false; status: 400; message: string }> {
    let url = typeof body.hhVacancyUrl === 'string' ? body.hhVacancyUrl.trim() : '';
    let titleHint: string | null = null;

    if (!url && body.tgMessageId != null && String(body.tgMessageId).trim()) {
        const row = await resolveUrlFromMessage(body.tgMessageId);
        if (!row) {
            return { ok: false, status: 400, message: 'TG message not found.' };
        }
        url = row.hh_vacancy_url || '';
        titleHint = row.title;
    }

    if (!isHhVacancyUrl(url)) {
        return { ok: false, status: 400, message: 'Required: hh.ru/vacancy/… URL (or tgMessageId with HH link).' };
    }
    const vacancyUrl = normalizeHhVacancyUrl(url);

    const creds = await resolveHhApplyCredentials(userId, body.email, body.password);
    if (!creds) {
        return {
            ok: false,
            status: 400,
            message: 'HH credentials missing — save on «Отправка заявок» or pass email/password.',
        };
    }

    const submits = await getVacancySubmitByUserId(userId);
    const submit = submits[0];
    const position =
        (typeof body.position === 'string' && body.position.trim()) ||
        submit?.position ||
        titleHint ||
        'Специалист';
    const message =
        (typeof body.message === 'string' && body.message.trim()) || submit?.message || 'Здравствуйте!';

    await upsertVacancyAuthCredentials(userId, creds.email, creds.password);

    const { jobId } = enqueueApply(
        {
            userId,
            email: creds.email,
            password: '',
            position,
            message,
            vacancyUrl,
            applyCap:
                typeof body.applyCap === 'number' && body.applyCap > 0 ? Math.floor(body.applyCap) : 1,
        },
        { source: 'telegram' },
    );
    return { ok: true, jobId };
}
