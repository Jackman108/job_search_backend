import type { HhJob, HhJobKind } from './job.js';

/**
 * Apply-aspect ports (AUDIT S0). HH runtime still uses HhJob*; Telegram will share these
 * shapes without moving Puppeteer. See docs/APPLY-ASPECT.md.
 */

/** Where a vacancy / apply job originated. */
export type VacancySource = 'hh' | 'telegram';

/** Job kinds that participate in the apply aspect (HH today; TG ingest later). */
export type ApplyJobKind = HhJobKind | 'tgIngest';

/**
 * Apply-aspect job DTO — existing HhJob plus explicit source.
 * HH enqueue paths may omit `source` (treated as `hh`); TG must set `telegram`.
 */
export type ApplyJob = HhJob & {
    source?: VacancySource;
};

/** Canonical feedback status strings used in UI / DB after mapping. */
export type ApplyFeedbackStatus =
    | 'Отклик отправлен'
    | 'Резюме просмотрено'
    | 'Приглашение'
    | 'Отказ'
    | 'Неизвестно';

/**
 * Port: map provider-raw status text → ApplyFeedbackStatus (or legacy Russian labels).
 * HH implementation today: `@market-hunter/hh-worker` `mapFeedbackStatus` (unchanged in S0).
 */
export type StatusMapper = (raw: string | undefined | null, source?: VacancySource) => string;
