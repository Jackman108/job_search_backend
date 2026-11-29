/** JS Job vacancies. */
export const jsjobVacanciesConfig = { table: 'jsjob_vacancies' as const };
export function validateJsJobVacanciesConfig(): void {}
export function jsjobVacancyTableIdent(): string {
    return jsjobVacanciesConfig.table;
}
