import { createRequire } from 'node:module';
import { Page } from 'puppeteer';
import { APPLY_SUCCESS_RE, SELECTORS, TIMEOUTS, VACANCY_STATUS } from '@market-hunter/hh-worker/config';
import { ProcessVacancyParams } from '@market-hunter/hh-worker/types';
import type { VacancyRepo } from '../../../job/vacancyRepo.types.js';
import { stage } from '../../helpers/stageLog.js';
import { detectApplyOutcome, detectEarlyPreflight, type ApplyDetectResult } from './detectApplyState.js';
import { dismissApplyExtras } from './dismissApplyExtras.js';
import { ensureSerpReady } from './ensureSerpReady.js';
import { saveSuccess } from './processVacancyPersist.js';
import type { ProcessVacancyResult } from './processVacancy.types.js';

const require = createRequire(import.meta.url);
const readBodyHintInPage = require('./readBodyHint.browser.js') as () => string;

export async function settle(ms = TIMEOUTS.SHORT): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
}

export function isNavContextError(error: unknown): boolean {
    const msg = error instanceof Error ? error.message : String(error);
    return /Execution context was destroyed|most likely because of a navigation|Cannot find context/i.test(msg);
}

/** Magritte often navigates away right after «Откликнуться» — wait before the next evaluate. */
export async function awaitPostSubmitSettle(page: Page): Promise<void> {
    await Promise.race([
        page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 4_000 }).catch(() => null),
        settle(1_200),
    ]);
}

export async function detectApplyOutcomeSafe(page: Page): Promise<ApplyDetectResult> {
    try {
        return await detectApplyOutcome(page);
    } catch (error) {
        if (!isNavContextError(error)) throw error;
        await settle(600);
        try {
            return await detectApplyOutcome(page);
        } catch (retryError) {
            if (!isNavContextError(retryError)) throw retryError;
            // Still mid-navigation — caller (or outer catch) recovers via recoverAfterNavContextError.
            return { success: false, captcha: false, formInvalid: false };
        }
    }
}

export async function leaveApplySurface(page: ProcessVacancyParams['page'], serpUrl?: string): Promise<void> {
    // Prefer hard SERP goto — Magritte often leaves us on /vacancy/* after submit.
    await dismissApplyExtras(page).catch(() => undefined);
    await settle();
    if (serpUrl) {
        await page.goto(serpUrl, { waitUntil: 'domcontentloaded', timeout: TIMEOUTS.LONG }).catch(() => undefined);
        await page.waitForSelector(SELECTORS.VACANCY_CARD, { timeout: TIMEOUTS.SEARCH }).catch(() => null);
        return;
    }
    await ensureSerpReady(page, serpUrl).catch(() => undefined);
}

/** Recover success/already when Magritte destroyed the evaluate context mid-submit. */
export async function recoverAfterNavContextError(params: {
    page: Page;
    data: ProcessVacancyParams['data'];
    userId: string;
    counters: ProcessVacancyParams['counters'];
    vacancyRepo: VacancyRepo;
    serpUrl?: string;
}): Promise<ProcessVacancyResult | null> {
    const { page, data, userId, counters, vacancyRepo, serpUrl } = params;
    await settle(800);
    const recovered = await detectApplyOutcomeSafe(page).catch(() => null);
    if (recovered?.success) {
        stage('nav recover', `success · ${data.id}`);
        await saveSuccess(data, userId, counters, vacancyRepo);
        await leaveApplySurface(page, serpUrl).catch(() => undefined);
        return 'success';
    }
    const early = await detectEarlyPreflight(page).catch(() => null);
    if (early === 'already') {
        stage('nav recover', `already · ${data.id}`);
        data.vacancy_status = VACANCY_STATUS.SUCCESS;
        await vacancyRepo.saveVacancy(data, userId).catch(() => undefined);
        counters.skippedCount++;
        await leaveApplySurface(page, serpUrl).catch(() => undefined);
        return 'skip';
    }
    const hint = await page.evaluate(readBodyHintInPage).catch(() => '');
    if (hint && (APPLY_SUCCESS_RE.test(hint) || /Вы\s+откликнулись/i.test(hint))) {
        stage('nav recover', `body success · ${data.id}`);
        await saveSuccess(data, userId, counters, vacancyRepo);
        await leaveApplySurface(page, serpUrl).catch(() => undefined);
        return 'success';
    }
    return null;
}
