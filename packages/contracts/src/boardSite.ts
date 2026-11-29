/** Target job board for TG multi-site apply (P2). Lead origin stays VacancySource. */
export type BoardSite = 'hh' | 'superjob' | 'avito' | 'jsjob';

export const BOARD_SITE_PRIORITY: readonly BoardSite[] = ['hh', 'superjob', 'avito', 'jsjob'] as const;

export function isBoardSite(value: string | null | undefined): value is BoardSite {
    return value === 'hh' || value === 'superjob' || value === 'avito' || value === 'jsjob';
}
