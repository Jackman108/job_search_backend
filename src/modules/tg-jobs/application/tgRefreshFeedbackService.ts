import { enqueueFeedbackRefresh, resolveHhApplyCredentials } from '../../hh-jobs/index.js';
import { upsertVacancyAuthCredentials } from '../../search-profile/index.js';

export type TgRefreshFeedbackBody = {
    email?: string;
    password?: string;
};

export type TgRefreshFeedbackResult =
    { ok: true; jobId: string } | { ok: false; status: number; message: string; code?: string };

/**
 * Reuse HH getFeedback job from TG UX — same worker, no TG-native status sync.
 */
export async function enqueueTgFeedbackRefresh(
    userId: string,
    body: TgRefreshFeedbackBody = {},
): Promise<TgRefreshFeedbackResult> {
    const creds = await resolveHhApplyCredentials(userId, body.email, body.password);
    if (!creds) {
        return {
            ok: false,
            status: 400,
            code: 'HH_CREDS_MISSING',
            message:
                'Нет сохранённых логина/пароля HH. Откройте «Отправка заявок», сохраните email и пароль — затем обновите отклики.',
        };
    }
    await upsertVacancyAuthCredentials(userId, creds.email, creds.password);
    const { jobId } = enqueueFeedbackRefresh({
        userId,
        email: creds.email,
        password: '',
    });
    return { ok: true, jobId };
}
