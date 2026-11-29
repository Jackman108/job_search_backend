/** Avito job queue (avitoSerp / avitoApply). */
export const avitoJobsConfig = {
    site: 'avito' as const,
};

export function validateAvitoJobsConfig(): void {
    // AVITO_SERP_URL / AVITO_APPLY_MODE validated at job run.
}
