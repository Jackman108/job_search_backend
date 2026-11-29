/** Canonical HH job ids are opaque UUIDs (randomUUID on enqueue). */
const JOB_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidHhJobId(id: string | null | undefined): boolean {
    return typeof id === 'string' && JOB_ID_RE.test(id);
}
