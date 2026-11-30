import { getUserProfile, isBoardEnabled } from '../../profile/index.js';
import { executeQuery } from '../../../utils/queryHelpers.js';
import { pickBoardFromUrls } from '../domain/boardUrl.js';
import { resolveEnabledAdapter } from './adapters/registry.js';
import type { SiteApplyResult } from '../domain/siteApplyAdapter.js';

export type TgApplyBody = {
    tgMessageId?: string | number;
    hhVacancyUrl?: string;
    vacancyUrl?: string;
    email?: string;
    password?: string;
    position?: string;
    message?: string;
    applyCap?: number;
};

type MsgRow = {
    id: string;
    hh_vacancy_url: string | null;
    primary_url: string | null;
    target_site: string | null;
    title: string | null;
    urls: string[] | null;
};

async function resolveMessage(tgMessageId: string | number): Promise<MsgRow | null> {
    const rows = await executeQuery<MsgRow>(
        `SELECT id::text AS id,
                hh_vacancy_url,
                primary_url,
                target_site,
                title,
                urls
         FROM tg_message WHERE id = $1 LIMIT 1`,
        [tgMessageId],
    );
    return rows[0] || null;
}

/** TG apply from inbox — HH deep-link only. */
export async function enqueueTgApply(userId: string, body: TgApplyBody): Promise<SiteApplyResult> {
    let url =
        (typeof body.vacancyUrl === 'string' && body.vacancyUrl.trim()) ||
        (typeof body.hhVacancyUrl === 'string' && body.hhVacancyUrl.trim()) ||
        '';
    let titleHint: string | null = null;

    if (!url && body.tgMessageId != null && String(body.tgMessageId).trim()) {
        const row = await resolveMessage(body.tgMessageId);
        if (!row) {
            return { ok: false, status: 400, message: 'TG message not found.' };
        }
        titleHint = row.title;
        url = row.hh_vacancy_url || '';
        if (!url && Array.isArray(row.urls)) {
            const hit = pickBoardFromUrls(row.urls);
            if (hit?.site === 'hh') url = hit.vacancyUrl;
        }
        if (!url && row.primary_url) {
            const hit = pickBoardFromUrls([row.primary_url]);
            if (hit?.site === 'hh') url = hit.vacancyUrl;
        }
    }

    if (!url) {
        return {
            ok: false,
            status: 400,
            message: 'Required: HH vacancy URL or tgMessageId with hh.ru link.',
        };
    }

    const hit = pickBoardFromUrls([url]);
    if (hit && hit.site !== 'hh') {
        return {
            ok: false,
            status: 400,
            code: 'TG_APPLY_HH_ONLY',
            message: `Telegram apply is HH-only. Use the ${hit.site} board page for that site.`,
        };
    }

    const adapter = resolveEnabledAdapter(url);
    if (!adapter) {
        return {
            ok: false,
            status: 400,
            code: 'BOARD_UNSUPPORTED',
            message: 'Unsupported or disabled board URL. TG_APPLY_BOARDS is HH-only.',
        };
    }

    const profile = await getUserProfile(userId);
    if (!isBoardEnabled(profile.board_flags || { hh: true, jsjob: false }, 'hh')) {
        return {
            ok: false,
            status: 403,
            code: 'BOARD_FLAG_OFF',
            message: 'HH board is disabled in your profile flags.',
        };
    }

    return adapter.apply({
        userId,
        vacancyUrl: url,
        title: titleHint,
        email: body.email,
        password: body.password,
        position: body.position,
        message: body.message,
        applyCap: body.applyCap,
    });
}

/** @deprecated alias — P1 name */
export const enqueueTgHhApply = enqueueTgApply;
