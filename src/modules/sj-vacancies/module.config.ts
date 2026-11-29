/** SuperJob vacancies contour. */
export const sjVacanciesConfig = {
    table: 'sj_vacancies' as const,
};

export function validateSjVacanciesConfig(): void {
    // No required env for list — SERP/apply tokens live on sj-jobs.
}

export function sjVacancyTableIdent(): string {
    return sjVacanciesConfig.table;
}
