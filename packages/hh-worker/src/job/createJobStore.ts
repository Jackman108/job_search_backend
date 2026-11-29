import { createFileJobStore } from './createFileJobStore.js';
import type { JobStorePort } from './jobStore.types.js';
import { isRedisJobStoreEnabled } from './redisJobMirror.js';

/**
 * Resolve job store. S5b: `HH_JOB_STORE=redis` still returns the file port
 * (claim/read SoT) while `writeJob` mirrors into Redis/Bull via `redisJobMirror`.
 */
export function createJobStore(): JobStorePort {
    if (isRedisJobStoreEnabled()) {
        // File port + mirror side-effect in store.writeJob — no separate Redis SoT yet (S5c).
        return createFileJobStore();
    }
    return createFileJobStore();
}
