import type { TgSiteApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';

const HH_VAC_RE = /^https?:\/\/(?:[\w.-]+\.)?hh\.ru\/vacancy\/\d+/i;

/**
 * JS Job candidate apply — jsjob.ru has no in-site candidate apply API.
 * Default JSJOB_APPLY_MODE=open → deep-link / open complete.
 * HH vacancy URLs must use the HH contour.
 */
export async function applyJsJob(payload: TgSiteApplyParams, broadcast: JobBroadcast): Promise<void> {
    const url = (payload.vacancyUrl || '').trim();
    if (!url) throw new Error('vacancyUrl required for JS Job apply');

    if (HH_VAC_RE.test(url)) {
        throw new Error('JSJOB_APPLY_USE_HH: hh.ru links apply via HH SearchForm / TG HH deep-link, not jsjobApply');
    }

    const mode = (process.env.JSJOB_APPLY_MODE || 'open').trim().toLowerCase();
    if (mode === 'harness' || payload.testHarness === true) {
        broadcast.broadcast(`JS Job harness apply ok url=${url}`);
        return;
    }

    if (mode === 'open' || mode === 'manual') {
        broadcast.broadcast(`JS Job open/deep-link apply ${url}`);
        return;
    }

    throw new Error(`JSJOB_APPLY_MODE unsupported: ${mode} (use open|harness)`);
}
