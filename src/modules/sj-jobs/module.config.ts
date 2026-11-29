/** SuperJob job queue (enqueue later — sjSerp / sjApply). */
export const sjJobsConfig = {
    site: 'superjob' as const,
};

export function validateSjJobsConfig(): void {
    // Tokens validated when enqueue lands (OPEN-WORK #21).
}
