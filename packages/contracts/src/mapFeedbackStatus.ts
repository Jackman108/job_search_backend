import type { VacancySource } from './applyAspect.js';

/**
 * Shared apply-aspect status map (AUDIT S1). HH and future TG use the same labels.
 * `source` reserved for provider-specific tweaks; HH/TG share one map today.
 */
export function mapFeedbackStatus(raw: string | undefined | null, _source?: VacancySource): string {
    const text = (raw || '').trim();
    if (!text) return 'Не рассмотрен';

    const lower = text.toLowerCase();

    if (
        /отказ|discard/.test(lower) ||
        /к\s+сожалению/.test(lower) ||
        /не\s+готов[аы]?\s+приглас/.test(lower) ||
        /не\s+приглас/.test(lower) ||
        /вынужден[аы]?\s+отказать|выбрали\s+другого|не\s+продолжаем\s+общение|отказать\s+в\s+трудоустройств/.test(lower)
    ) {
        return 'Отказ';
    }

    if (
        /ваканси[яи]\s+в\s+архиве|в\s+архиве|архивн|недоступн|снят[ао]?\s+с\s+публикац|vacancy\s+(is\s+)?archiv/.test(
            lower,
        )
    ) {
        return 'Вакансия в архиве';
    }

    if (
        /приглашен|пригласил|собеседован|интервью|\binvite\b|\binterview\b|\binvitation\b/.test(lower) ||
        /будем\s+рады\s+видеть|удобно\s+(ли\s+)?созвон|назначить\s+собеседован/.test(lower)
    ) {
        return 'Приглашение';
    }

    if (/просмотр|viewed/.test(lower)) return 'Резюме просмотрено';
    if (/отклик\s+на\s+вакансию|на\s+рассмотрен|не\s*рассмотрен|^response$|^отклик$/.test(lower)) {
        return 'Не рассмотрен';
    }
    return 'Не рассмотрен';
}

/** Prefer final reject/archive over invite when signals conflict. */
export function pickBestFeedbackStatus(rawTitles: string[], source?: VacancySource): string {
    if (!rawTitles.length) return 'Не рассмотрен';
    const mapped = rawTitles.map((t) => mapFeedbackStatus(t, source));
    const rank = (s: string): number => {
        if (s === 'Отказ') return 0;
        if (s === 'Вакансия в архиве') return 1;
        if (s === 'Приглашение') return 2;
        if (s === 'Резюме просмотрено') return 3;
        return 4;
    };
    return mapped.reduce((best, cur) => (rank(cur) < rank(best) ? cur : best));
}
