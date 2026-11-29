import path from 'path';

/** True when resolved path is JOBS_DIR or a file strictly under it (no escape). */
export function isPathInsideJobsDir(filePath: string, jobsDir: string): boolean {
    const root = path.resolve(jobsDir);
    const resolved = path.resolve(filePath);
    const prefix = root.endsWith(path.sep) ? root : root + path.sep;
    return resolved === root || resolved.startsWith(prefix);
}
