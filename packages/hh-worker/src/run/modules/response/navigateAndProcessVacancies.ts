import { HH_SCRAPE } from '@market-hunter/hh-worker/config';
import { NavigateAndProcessVacanciesParams } from '@market-hunter/hh-worker/types';
import { delayBeforeApply, isStopped, readApplyCap, stop } from '@market-hunter/hh-worker/lib';
import { patchLiveApplySummary } from '../../helpers/patchLiveApplySummary.js';
import { stage } from '../../helpers/stageLog.js';
import { announceApplyFound } from './announceApplyFound.js';
import { ensureSerpReady } from './ensureSerpReady.js';
import { getVacancies } from './getVacancies.js';
import { goToNextSerpPage } from './goToNextSerpPage.js';
import { processVacancy } from './processVacancy.js';

export type ApplyLoopStats = {
    pages: number;
    found: number;
    foundListed?: number;
    applyablePage1?: number;
    alreadyInDb?: number;
    endReason: 'last_page' | 'page_cap' | 'apply_cap' | 'dry_run' | 'stopped';
};

/** pg BIGINT / JSON often arrive as string — normalize so the skip Set matches SERP ids. */
function toVacancyId(raw: unknown): number | null {
    const id = typeof raw === 'number' ? raw : Number(raw);
    return Number.isFinite(id) && id > 0 ? id : null;
}

export async function navigateAndProcessVacancies({
    userId,
    page,
    counters,
    message,
    browser,
    vacancyRepo,
    broadcast,
    jobId,
    serpUrl,
    dryRun = false,
    applyCap,
}: NavigateAndProcessVacanciesParams): Promise<ApplyLoopStats> {
    const successCap = readApplyCap(applyCap);
    let currentPage = 0;
    let consecutiveApplyFailures = 0;
    const maxPages = HH_SCRAPE.TOTAL_PAGES;
    /** Stable DB skip set — never grows with this run's applies. */
    const dbIds = new Set<number>();
    /** DB + this run — meet again on SERP → skip, do not re-apply. */
    const processedIds = new Set<number>();
    /** Unique SERP applyable ids already in DB that we saw this run. */
    const seenAlreadyInDb = new Set<number>();
    let liveSerpUrl = serpUrl || page.url();
    let pagesVisited = 0;
    let found = 0;
    let foundListed = 0;
    let applyablePage1 = 0;
    let alreadyInDb = 0;
    let announcedFound = false;

    try {
        const vacanciesFromDb = await vacancyRepo.getVacanciesUser(userId);
        for (const vacancy of vacanciesFromDb) {
            const id = toVacancyId(vacancy.id);
            if (id) {
                dbIds.add(id);
                processedIds.add(id);
            }
        }
        stage('skip set', `${dbIds.size} already in DB`);
    } catch (err) {
        console.error(`Error retrieving vacancies for user ${userId}: ${err}`);
        throw err instanceof Error ? err : new Error(String(err));
    }

    stage('apply loop');

    while (currentPage < maxPages) {
        if (isStopped()) {
            await stop(browser);
            return packStats('stopped');
        }

        try {
            pagesVisited = currentPage + 1;
            stage('page', `${pagesVisited}/${maxPages}`);
            await ensureSerpReady(page, liveSerpUrl);
            liveSerpUrl = page.url();

            if (!announcedFound) {
                const snap = await announceApplyFound({ page, jobId, dbIds, broadcast });
                found = snap.found;
                foundListed = snap.foundListed;
                applyablePage1 = snap.applyablePage1;
                alreadyInDb = snap.alreadyInDb;
                announcedFound = true;
            }

            // Always take the next live card — never iterate stale ElementHandles.
            while (!isStopped()) {
                const visible = await getVacancies(page);
                for (const { data } of visible) {
                    const id = toVacancyId(data.id);
                    if (id !== null && dbIds.has(id)) seenAlreadyInDb.add(id);
                }
                const remaining = visible.filter(({ data }) => {
                    const id = toVacancyId(data.id);
                    return id !== null && !processedIds.has(id);
                });
                if (remaining.length === 0) {
                    stage('page empty');
                    break;
                }

                const { data } = remaining[0];
                const vacancyId = toVacancyId(data.id);
                if (!vacancyId) continue;
                // Mark before apply so a retry/re-scrape in the same run cannot re-queue it.
                processedIds.add(vacancyId);
                data.id = vacancyId;

                stage(
                    'queue',
                    `${processedIds.size} · left=${remaining.length} · ok=${counters.successfullySubmittedCount} skip=${counters.skippedCount} fail=${counters.failedCount}`,
                );

                if (successCap && counters.successfullySubmittedCount >= successCap) {
                    stage('apply cap', `ok=${counters.successfullySubmittedCount} cap=${successCap}`);
                    return packStats('apply_cap');
                }

                if (dryRun) {
                    stage('dry-run', `list-only ${vacancyId}`);
                    counters.skippedCount++;
                    patchLiveApplySummary(jobId, counters, pagesVisited);
                    continue;
                }

                const waitedMs = await delayBeforeApply(consecutiveApplyFailures);
                stage('pace', `${waitedMs}ms (failures=${consecutiveApplyFailures})`);

                try {
                    const result = await processVacancy({
                        page,
                        data,
                        counters,
                        message,
                        userId,
                        vacancyRepo,
                        broadcast,
                        jobId,
                        serpUrl: liveSerpUrl,
                    });

                    if (result === 'captcha') {
                        // No Magritte picture / unsolved — fail this card and keep the loop
                        // (do not tear down the browser; that hid found-count UI on error).
                        stage('captcha', 'unsolved — continue queue');
                        consecutiveApplyFailures += 1;
                        patchLiveApplySummary(jobId, counters, pagesVisited);
                        await ensureSerpReady(page, liveSerpUrl).catch(() => undefined);
                        continue;
                    }

                    consecutiveApplyFailures = result === 'fail' ? consecutiveApplyFailures + 1 : 0;
                    // Never replace SERP url with /vacancy/* — that poisoned the next ensureSerpReady.
                    const afterUrl = page.url();
                    if (/\/search\/vacancy/i.test(afterUrl) || /vacancy_search/i.test(afterUrl)) {
                        liveSerpUrl = afterUrl;
                    }
                    patchLiveApplySummary(jobId, counters, pagesVisited);
                    if (!(await page.evaluate(() => /\/search\/vacancy/i.test(location.pathname)).catch(() => false))) {
                        await ensureSerpReady(page, liveSerpUrl).catch(() => undefined);
                    }
                } catch (err) {
                    consecutiveApplyFailures += 1;
                    console.error(`Error processing vacancy with ID ${data.id}:`, err);
                    patchLiveApplySummary(jobId, counters, pagesVisited);
                    await ensureSerpReady(page, liveSerpUrl).catch(() => undefined);
                }
            }

            if (isStopped()) {
                await stop(browser);
                return packStats('stopped');
            }

            const moved = await goToNextSerpPage(page);
            if (!moved) {
                stage('pager end', `last page reached (${pagesVisited})`);
                return packStats('last_page');
            }
            currentPage++;
            liveSerpUrl = page.url();
        } catch (err) {
            if (err instanceof Error && /CAPTCHA/i.test(err.message)) {
                throw err;
            }
            console.error('Error during page processing:', err);
            const moved = await goToNextSerpPage(page).catch(() => false);
            if (!moved) {
                return packStats('last_page', pagesVisited || currentPage + 1);
            }
            currentPage++;
            liveSerpUrl = page.url();
            await ensureSerpReady(page, liveSerpUrl).catch(() => undefined);
        }
    }

    stage('pager cap', `reached HH_TOTAL_PAGES=${maxPages}`);
    return packStats('page_cap', pagesVisited || currentPage + 1);

    function packStats(
        endReason: 'last_page' | 'page_cap' | 'apply_cap' | 'dry_run' | 'stopped',
        pages = pagesVisited,
    ): ApplyLoopStats {
        const processed = counters.successfullySubmittedCount + counters.skippedCount + counters.failedCount;
        const dbSkip = Math.max(alreadyInDb, seenAlreadyInDb.size);
        return {
            pages,
            // Never leave found < cards we actually handled (virtualization undercount).
            found: Math.max(found, foundListed, processed),
            foundListed: foundListed || undefined,
            applyablePage1: announcedFound ? applyablePage1 : undefined,
            alreadyInDb: announcedFound ? dbSkip : undefined,
            endReason,
        };
    }
}
