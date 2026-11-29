import type { HhJob, HhJobKind, VacancySource } from './job.js';

/**
 * Apply-aspect ports (AUDIT S0). HH runtime still uses HhJob*; Telegram will share these
 * shapes without moving Puppeteer. See docs/APPLY-ASPECT.md.
 */

export type { VacancySource };

/** Job kinds that participate in the apply aspect (HH + TG ingest). */
export type ApplyJobKind = HhJobKind;

/**
 * Apply-aspect job DTO — existing HhJob plus explicit source.
 * HH enqueue paths may omit `source` (treated as `hh`); TG must set `telegram`.
 */
export type ApplyJob = HhJob & {
    source?: VacancySource;
};

/** Canonical feedback status strings used in UI / DB after mapping. */
export type ApplyFeedbackStatus =
    'Не рассмотрен' | 'Резюме просмотрено' | 'Приглашение' | 'Отказ' | 'Вакансия в архиве';

/**
 * Port: map provider-raw status text → ApplyFeedbackStatus labels.
 * Shared impl: `mapFeedbackStatus` in this package (AUDIT S1).
 */
export type StatusMapper = (raw: string | undefined | null, source?: VacancySource) => string;
