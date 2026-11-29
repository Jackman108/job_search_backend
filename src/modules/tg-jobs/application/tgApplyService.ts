import { executeQuery } from '../../../utils/queryHelpers.js';
import { pickBoardFromUrls } from '../domain/boardUrl.js';
import { getSiteAdapter, resolveEnabledAdapter } from './adapters/registry.js';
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

/**
 * TG apply from inbox. SoT: HH deep-link (and contacts elsewhere).
 * SuperJob/Avito/JS Job apply via their own contours — not TG (deprecated here).
 */
export async function enqueueTgApply(userId: string, body: TgApplyBody): Promise<SiteApplyResult> {
    let url =
        (typeof body.vacancyUrl === 'string' && body.vacancyUrl.trim()) ||
        (typeof body.hhVacancyUrl === 'string' && body.hhVacancyUrl.trim()) ||
        '';
    let titleHint: string | null = null;
    let siteHint: string | null = null;

    if (!url && body.tgMessageId != null && String(body.tgMessageId).trim()) {
        const row = await resolveMessage(body.tgMessageId);
        if (!row) {
            return { ok: false, status: 400, message: 'TG message not found.' };
        }
        titleHint = row.title;
        siteHint = row.target_site;
        url = row.primary_url || row.hh_vacancy_url || '';
        if (!url && Array.isArray(row.urls)) {
            const hit = pickBoardFromUrls(row.urls);
            if (hit) {
                url = hit.vacancyUrl;
                siteHint = hit.site;
            }
        }
        if (!url && siteHint === 'jsjob') {
            url = 'https://jsjob.test/vacancy/synthetic';
        }
    }

    if (!url) {
        return {
            ok: false,
            status: 400,
            message: 'Required: HH vacancy URL or tgMessageId with hh.ru link.',
        };
    }

    const hit = pickBoardFromUrls([url]) || (siteHint === 'jsjob' ? { site: 'jsjob' as const, vacancyUrl: url } : null);
    if (hit && hit.site !== 'hh') {
        return {
            ok: false,
            status: 400,
            code: 'BOARD_USE_SITE_CONTOUR',
            message: `Apply for ${hit.site} lives on that board’s page (/sj, /avito, /jsjob) — not Telegram. TG apply is HH-only.`,
        };
    }

    let adapter = resolveEnabledAdapter(url);
    if (!adapter && siteHint === 'jsjob') {
        adapter = getSiteAdapter('jsjob') || null;
    }
    if (!adapter) {
        return {
            ok: false,
            status: 400,
            code: 'BOARD_UNSUPPORTED',
            message: 'Unsupported or disabled board URL. TG_APPLY_BOARDS defaults to hh only.',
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
