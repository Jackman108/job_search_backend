import fs from 'node:fs';
import path from 'node:path';
import { cancelJobsForUser, JOBS_DIR, listJobs } from '../../hh-jobs/index.js';

/** Cancel running jobs and delete file-backed job artifacts for the user. */
export function wipeUserJobs(userId: string): { cancelled: number; removedFiles: number } {
    const cancelled = cancelJobsForUser(userId).cancelledJobIds.length;
    let removedFiles = 0;
    for (const job of listJobs().filter((j) => j.userId === userId)) {
        const base = path.join(JOBS_DIR, job.id);
        for (const p of [`${base}.json`, `${base}.captcha-answer`, `${base}-captcha.png`]) {
            try {
                if (fs.existsSync(p)) {
                    fs.unlinkSync(p);
                    removedFiles += 1;
                }
            } catch {
                /* best-effort */
            }
        }
    }
    return { cancelled, removedFiles };
}
