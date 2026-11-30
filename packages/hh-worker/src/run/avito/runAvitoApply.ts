import type { AvitoApplyParams } from '@market-hunter/contracts';
import type { JobBroadcast } from '../../job/broadcast.types.js';
import { applyAvito } from '../siteApply/avitoApply.js';

/** Avito single-vacancy apply in avito contour (reuses site adapter). */
export async function runAvitoApply(payload: AvitoApplyParams, broadcast: JobBroadcast): Promise<void> {
    await applyAvito(
        {
            userId: payload.userId,
            site: 'avito',
            vacancyUrl: payload.vacancyUrl,
            title: payload.title,
            message: payload.message,
        },
        broadcast,
    );
}
