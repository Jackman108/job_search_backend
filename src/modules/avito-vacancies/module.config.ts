/** Avito vacancies. */
export const avitoVacanciesConfig = { table: 'avito_vacancies' as const };
export function validateAvitoVacanciesConfig(): void {}
export function avitoVacancyTableIdent(): string {
    return avitoVacanciesConfig.table;
}
