import type { Page } from 'puppeteer';
import type { JobBroadcast } from '../../../job/broadcast.types.js';
import { updateJob } from '../../../job/store.js';
import { stage } from '../../helpers/stageLog.js';
import { getVacancies } from './getVacancies.js';
import { readSerpFoundCount } from './readSerpFoundCount.js';
import { warmSerpCards } from './warmSerpCards.js';

export type AnnounceApplyFoundResult = {
    found: number;
    foundListed: number;
    applyablePage1: number;
    /** Visible page-1 applyable cards whose id is already in the user's DB. */
    alreadyInDb: number;
};

function toVacancyId(raw: unknown): number | null {
    const id = typeof raw === 'number' ? raw : Number(raw);
    return Number.isFinite(id) && id > 0 ? id : null;
}

/**
 * Snapshot SERP header + page-1 applyable split (new vs already in DB).
 * `alreadyInDb` is overlap on the visible SERP — never total DB size.
 */
export async function announceApplyFound(params: {
    page: Page;
    jobId: string;
    dbIds: ReadonlySet<number>;
    broadcast: JobBroadcast;
}): Promise<AnnounceApplyFoundResult> {
    const { page, jobId, dbIds, broadcast } = params;

    await warmSerpCards(page);
    const listed = await readSerpFoundCount(page);
    const visible = await getVacancies(page);

    let applyablePage1 = 0;
    let alreadyInDb = 0;
    for (const { data } of visible) {
        const id = toVacancyId(data.id);
        if (id === null) continue;
        if (dbIds.has(id)) alreadyInDb += 1;
        else applyablePage1 += 1;
    }

    const found = listed > 0 ? listed : applyablePage1 + alreadyInDb;
    const lastEvent =
        listed > 0
            ? `Найдено ${listed} вакансий (к отклику на стр.1: ${applyablePage1}, уже в базе на стр.1: ${alreadyInDb})`
            : `Найдено ${applyablePage1} вакансий к отклику на стр.1 (уже в базе на стр.1: ${alreadyInDb})`;

    updateJob(jobId, {
        lastEvent,
        lastEventAt: new Date().toISOString(),
        summary: {
            found,
            foundListed: listed > 0 ? listed : undefined,
            applyablePage1,
            alreadyInDb,
            success: 0,
            skipped: 0,
            failed: 0,
            pages: 0,
        },
    });
    broadcast.broadcast(lastEvent);
    stage('found', lastEvent);

    return { found, foundListed: listed, applyablePage1, alreadyInDb };
}
