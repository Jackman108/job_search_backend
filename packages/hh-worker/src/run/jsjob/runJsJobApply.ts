import type { JsJobApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';
import { applyJsJob } from '../siteApply/jsjobApply.js';

/** JS Job single-vacancy apply in jsjob contour (live open / harness). */
export async function runJsJobApply(payload: JsJobApplyParams, broadcast: JobBroadcast): Promise<void> {
    const harness = (process.env.JSJOB_APPLY_MODE || 'open').trim().toLowerCase() === 'harness';
    await applyJsJob(
        {
            userId: payload.userId,
            site: 'jsjob',
            vacancyUrl: payload.vacancyUrl,
            title: payload.title,
            message: payload.message,
            testHarness: harness,
        },
        broadcast,
    );
}
