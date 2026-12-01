import { createRequire } from 'node:module';
import { Page } from 'puppeteer';
import { APPLY_SUCCESS_RE, SELECTORS, TIMEOUTS, VACANCY_STATUS } from '@market-hunter/hh-worker/config';
import { ProcessVacancyParams } from '@market-hunter/hh-worker/types';
import type { VacancyRepo } from '../../../job/vacancyRepo.types.js';
import { stage } from '../../helpers/stageLog.js';
import { readCaptchaSrc, waitAndSubmitCaptchaAnswer } from '../../helpers/waitForCaptchaAnswer.js';
import { clickVacancyApply } from './clickVacancyApply.js';
import { clickVacancyPageApply } from './clickVacancyPageApply.js';
import {
    detectApplyOutcome,
    detectEarlyPreflight,
    isSubmitDisabled,
    type ApplyDetectResult,
} from './detectApplyState.js';
import { dismissApplyExtras } from './dismissApplyExtras.js';
import { ensureSerpReady } from './ensureSerpReady.js';
import { fillNativeValue } from './fillNativeValue.js';
import { submitApplyResponse } from './submitApplyResponse.js';
import { waitForApplySurface } from './waitForApplySurface.js';

const require = createRequire(import.meta.url);
const clickResponseLinkTopInPage = require('./clickResponseLinkTop.browser.js') as (sels: typeof SELECTORS) => void;
const clickCoverLetterToggleInPage = require('./clickCoverLetterToggle.browser.js') as () => boolean;
const visibleCaptchaInPage = require('./visibleCaptcha.browser.js') as (sels: typeof SELECTORS) => boolean;
const readBodyHintInPage = require('./readBodyHint.browser.js') as () => string;

export type ProcessVacancyResult = 'success' | 'fail' | 'skip' | 'captcha';

async function settle(ms = TIMEOUTS.SHORT): Promise<void> {
    await new Promise((r) => setTimeout(r, ms));
}

function isNavContextError(error: unknown): boolean {
    const msg = error instanceof Error ? error.message : String(error);
    return /Execution context was destroyed|most likely because of a navigation|Cannot find context/i.test(msg);
}

/** Magritte often navigates away right after «Откликнуться» — wait before the next evaluate. */
async function awaitPostSubmitSettle(page: Page): Promise<void> {
    await Promise.race([
        page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 4_000 }).catch(() => null),
        settle(1_200),
    ]);
}

async function detectApplyOutcomeSafe(page: Page): Promise<ApplyDetectResult> {
    try {
        return await detectApplyOutcome(page);
    } catch (error) {
        if (!isNavContextError(error)) throw error;
        await settle(600);
        return detectApplyOutcome(page);
    }
}

async function saveSkip(
    data: ProcessVacancyParams['data'],
    userId: string,
    counters: ProcessVacancyParams['counters'],
    vacancyRepo: VacancyRepo,
    reason: string,
): Promise<void> {
    counters.skippedCount++;
    data.vacancy_status = VACANCY_STATUS.SKIP;
    await vacancyRepo.saveVacancy(data, userId);
    console.log(`Vacancy ${data.id} skipped (${reason}) → status ${VACANCY_STATUS.SKIP} · ${data.title_vacancy}`);
}

async function saveFail(
    data: ProcessVacancyParams['data'],
    _userId: string,
    counters: ProcessVacancyParams['counters'],
    _vacancyRepo: VacancyRepo,
    reason: string,
): Promise<void> {
    // Do NOT persist failures — only SUCCESS / intentional skips belong in shared vacancies.
    // Writing fails made the next SERP pass skip cards that never got a real отклик.
    counters.failedCount++;
    if (!counters.failReasons) counters.failReasons = {};
    counters.failReasons[reason] = (counters.failReasons[reason] ?? 0) + 1;
    console.log(`Vacancy ${data.id} failed (${reason}) — not saved · ${data.title_vacancy}`);
}

async function saveSuccess(
    data: ProcessVacancyParams['data'],
    userId: string,
    counters: ProcessVacancyParams['counters'],
    vacancyRepo: VacancyRepo,
): Promise<void> {
    counters.successfullySubmittedCount++;
    data.vacancy_status = VACANCY_STATUS.SUCCESS;
    await vacancyRepo.saveVacancy(data, userId);
    console.log(`Vacancy ${data.id} saved as success · ${data.title_vacancy}`);
}

async function leaveApplySurface(page: ProcessVacancyParams['page'], serpUrl?: string): Promise<void> {
    // Prefer hard SERP goto — Magritte often leaves us on /vacancy/* after submit.
    // Do not race-abort ensureSerpReady at MODAL (20s): that left the page on the
    // vacancy and the next getVacancies burned LONG (120s) waiting for SERP cards.
    await dismissApplyExtras(page).catch(() => undefined);
    await settle();
    if (serpUrl) {
        await page.goto(serpUrl, { waitUntil: 'domcontentloaded', timeout: TIMEOUTS.LONG }).catch(() => undefined);
        await page.waitForSelector(SELECTORS.VACANCY_CARD, { timeout: TIMEOUTS.SEARCH }).catch(() => null);
        return;
    }
    await ensureSerpReady(page, serpUrl).catch(() => undefined);
}

export async function processVacancy({
    page,
    data,
    counters,
    message,
    userId,
    vacancyRepo,
    broadcast,
    jobId,
    serpUrl,
}: ProcessVacancyParams): Promise<ProcessVacancyResult> {
    try {
        stage('vacancy', `${data.id} ${data.title_vacancy ?? ''}`.trim());
        await ensureSerpReady(page, serpUrl);

        // Magritte SERP virtualizes cards (card_missing) — prefer vacancy-page CTA when URL known.
        let opened = false;
        if (data.url_vacancy) {
            stage('apply page', String(data.id));
            const pageApply = await clickVacancyPageApply(page, data.url_vacancy);
            opened = pageApply.ok;
            if (pageApply.title && (!data.title_vacancy || data.title_vacancy === 'Заголовок не найден')) {
                data.title_vacancy = pageApply.title;
            }
        }
        if (!opened) {
            stage('apply serp', String(data.id));
            opened = await clickVacancyApply(page, data.id);
        }
        if (!opened) {
            await saveFail(data, userId, counters, vacancyRepo, 'apply_control_missing');
            await ensureSerpReady(page, serpUrl);
            return 'fail';
        }

        let surfaceReady = await waitForApplySurface(page);
        if (!surfaceReady && data.url_vacancy) {
            stage('apply surface retry', String(data.id));
            const retry = await clickVacancyPageApply(page, data.url_vacancy);
            if (retry.ok) surfaceReady = await waitForApplySurface(page);
        }
        if (!surfaceReady) {
            const dbgUrl = page.url();
            stage('apply surface miss', `${data.id} · ${dbgUrl}`);
            await page.screenshot({ path: `screenshot-no-surface-${data.id}.png` }).catch(() => null);
            await saveFail(data, userId, counters, vacancyRepo, 'apply_surface_missing');
            await leaveApplySurface(page, serpUrl);
            return 'fail';
        }

        // Rare Magritte gate — do not burn MODAL (20s) on every vacancy when absent.
        const relocationModal = await page
            .waitForSelector(SELECTORS.RELOCATION_MODAL_TITLE, { timeout: TIMEOUTS.SHORT * 2 })
            .catch(() => null);

        if (relocationModal) {
            const modalText = await page.evaluate((el) => el.textContent, relocationModal);
            if (modalText?.includes('Вы откликаетесь на вакансию в другой стране')) {
                await page.click(SELECTORS.RELOCATION_CONFIRM).catch(() => undefined);
            }
        }

        await page.evaluate(clickResponseLinkTopInPage, SELECTORS);

        const early = await detectEarlyPreflight(page);
        if (early === 'already') {
            // Persist SUCCESS so the next SERP pass skips this card, but do NOT
            // bump successfullySubmittedCount — that KPI / apply_cap is for real submits.
            // Counting «уже откликались» as success made success > found and burned the cap.
            data.vacancy_status = VACANCY_STATUS.SUCCESS;
            await vacancyRepo.saveVacancy(data, userId);
            counters.skippedCount++;
            console.log(`Vacancy ${data.id} already applied on HH — saved SUCCESS, skip KPI · ${data.title_vacancy}`);
            await leaveApplySurface(page, serpUrl);
            return 'skip';
        }
        if (early === 'hidden_resume' || early === 'employer_questions') {
            await leaveApplySurface(page, serpUrl);
            await saveSkip(data, userId, counters, vacancyRepo, early);
            return 'skip';
        }

        stage('cover letter', String(data.id));
        // Short probe only — Magritte often has no data-qa; do not burn SEARCH (10s) twice via scroll helper.
        const coverToggle = await page
            .waitForSelector(SELECTORS.COVER_LETTER_TOGGLE, { timeout: TIMEOUTS.SHORT * 2, visible: true })
            .catch(() => null);
        if (coverToggle) {
            await coverToggle.click().catch(() => undefined);
        } else {
            const opened = await page.evaluate(clickCoverLetterToggleInPage).catch(() => false);
            if (!opened) {
                const pierced = await page.$('::-p-text(Добавить сопроводительное)').catch(() => null);
                if (pierced) await pierced.click().catch(() => undefined);
            }
        }

        await page.waitForSelector(SELECTORS.COVER_LETTER_INPUT, { timeout: TIMEOUTS.SHORT * 3 }).catch(() => null);
        const coverFilled = await fillNativeValue(page, SELECTORS.COVER_LETTER_INPUT, message);
        if (!coverFilled) {
            stage('cover letter skip', `no input · ${data.id}`);
        }

        if (await isSubmitDisabled(page)) {
            await leaveApplySurface(page, serpUrl);
            await saveSkip(data, userId, counters, vacancyRepo, 'disabled_submit');
            return 'skip';
        }

        stage('submit', String(data.id));
        const submitted = await submitApplyResponse(page);
        if (!submitted) {
            await leaveApplySurface(page, serpUrl);
            await saveFail(data, userId, counters, vacancyRepo, 'no_submit_control');
            return 'fail';
        }

        // Submit often triggers Magritte navigation — settle before any page.evaluate.
        await awaitPostSubmitSettle(page);

        // Detect success BEFORE dismissApplyExtras — Magritte toasts are the marker and get closed.
        let outcome = await detectApplyOutcomeSafe(page);
        for (let i = 0; i < 5 && !outcome.success && !outcome.captcha && !outcome.formInvalid; i++) {
            await settle(400);
            outcome = await detectApplyOutcomeSafe(page);
        }

        await dismissApplyExtras(page).catch(() => undefined);
        if (!outcome.success && !outcome.captcha && !outcome.formInvalid) {
            await settle(400);
            outcome = await detectApplyOutcomeSafe(page);
        }

        if (outcome.captcha) {
            const src = await readCaptchaSrc(page);
            const hasVisibleCaptcha = await page.evaluate(visibleCaptchaInPage, SELECTORS).catch(() => false);

            // Hidden Magritte captcha markup on vacancy pages — do not block the queue.
            if (!src && !hasVisibleCaptcha) {
                stage('captcha', `false positive · ${data.id}`);
                outcome = { ...outcome, captcha: false };
            } else {
                broadcast.broadcast('CAPTCHA mid-apply — waiting for POST /jobs/:id/captcha');
                await page.screenshot({ path: 'screenshot-CAPTCHA-apply.png' }).catch(() => null);
                const solved = await waitAndSubmitCaptchaAnswer(jobId, page, src);
                if (!solved) {
                    await saveFail(data, userId, counters, vacancyRepo, 'captcha');
                    await leaveApplySurface(page, serpUrl).catch(() => undefined);
                    return 'captcha';
                }
                await settle(TIMEOUTS.SHORT * 2);
                outcome = await detectApplyOutcome(page);
                if (outcome.captcha) {
                    await saveFail(data, userId, counters, vacancyRepo, 'captcha_still');
                    await leaveApplySurface(page, serpUrl).catch(() => undefined);
                    return 'captcha';
                }
            }
        }

        if (outcome.success) {
            await saveSuccess(data, userId, counters, vacancyRepo);
            await leaveApplySurface(page, serpUrl);
            return 'success';
        }

        const bodyHint = await page.evaluate(readBodyHintInPage).catch(() => '');
        stage('outcome miss', bodyHint || 'empty body');
        await page.screenshot({ path: `screenshot-no-success-${data.id}.png` }).catch(() => null);

        await leaveApplySurface(page, serpUrl);
        await saveFail(data, userId, counters, vacancyRepo, outcome.formInvalid ? 'form_invalid' : 'no_success_marker');
        return 'fail';
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        stage('vacancy exception', `${data.id} · ${msg.slice(0, 180)}`);
        await page.screenshot({ path: 'screenshot-during.png' }).catch(() => null);
        console.error('An error during the processing of a vacancy:', error);

        // Post-submit Magritte navigation often looks like a hard fail while «Вы откликнулись» is already on screen.
        if (isNavContextError(error)) {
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
        }

        await leaveApplySurface(page, serpUrl).catch(() => undefined);
        const reason = `exception:${msg.replace(/\s+/g, ' ').slice(0, 96)}`;
        await saveFail(data, userId, counters, vacancyRepo, reason).catch(() => undefined);
        return 'fail';
    }
}
