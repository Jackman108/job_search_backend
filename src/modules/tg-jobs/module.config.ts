/** TG jobs (ingest queue). Apply from TG = later (#15). */
export const tgJobsConfig = {
    kindIngest: 'tgIngest' as const,
};

export function validateTgJobsConfig(): void {
    // TG_BOT_TOKEN required at job runtime, not at API boot.
}
