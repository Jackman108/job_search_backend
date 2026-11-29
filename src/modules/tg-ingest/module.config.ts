/** TG inbox HTTP (P0 read-only). Poll script lives in packages/tg-ingest. */
export const tgIngestConfig = {
    defaultListLimit: 50,
    maxListLimit: 200,
};

export function validateTgIngestConfig(): void {
    // Tables via migration 007; no required env for list API.
}
