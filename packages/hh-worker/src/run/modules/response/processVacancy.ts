import { createRequire } from 'node:module';
import { SELECTORS, TIMEOUTS, VACANCY_STATUS } from '@market-hunter/hh-worker/config';
import { ProcessVacancyParams } from '@market-hunter/hh-worker/types';
import { stage } from '../../helpers/stageLog.js';
import { readCaptchaSrc, waitAndSubmitCaptchaAnswer } from '../../helpers/waitForCaptchaAnswer.js';
import { clickVacancyApply } from './clickVacancyApply.js';
import { clickVacancyPageApply } from './clickVacancyPageApply.js';
import { detectEarlyPreflight, isSubmitDisabled } from './detectApplyState.js';
import { dismissApplyExtras } from './dismissApplyExtras.js';
import { ensureSerpReady } from './ensureSerpReady.js';
import { fillNativeValue } from './fillNativeValue.js';
import { accountRestrictMatches, HhAccountRestrictedError } from '../../helpers/accountRestrict.js';
import { debugScreenshot } from '../../helpers/debugScreenshot.js';
import {
    awaitPostSubmitSettle,
    detectApplyOutcomeSafe,
    isNavContextError,
    leaveApplySurface,
    recoverAfterNavContextError,
    settle,
} from './processVacancyNav.js';
import { saveFail, saveSkip, saveSuccess } from './processVacancyPersist.js';
import type { ProcessVacancyResult } from './processVacancy.types.js';
import { submitApplyResponse } from './submitApplyResponse.js';
import { waitForApplySurface } from './waitForApplySurface.js';

const require = createRequire(import.meta.url);
const clickResponseLinkTopInPage = require('./clickResponseLinkTop.browser.js') as (sels: typeof SELECTORS) => void;
const clickCoverLetterToggleInPage = require('./clickCoverLetterToggle.browser.js') as () => boolean;
const visibleCaptchaInPage = require('./visibleCaptcha.browser.js') as (sels: typeof SELECTORS) => boolean;
const readBodyHintInPage = require('./readBodyHint.browser.js') as () => string;

export type { ProcessVacancyResult } from './processVacancy.types.js';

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

        // Magritte SERP virtualizes cards — prefer vacancy-page CTA when URL known.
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
            stage('apply surface miss', `${data.id} · ${page.url()}`);
            await debugScreenshot(page, `screenshot-no-surface-${data.id}.png`);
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
        const coverToggle = await page
            .waitForSelector(SELECTORS.COVER_LETTER_TOGGLE, { timeout: TIMEOUTS.SHORT * 2, visible: true })
            .catch(() => null);
        if (coverToggle) {
            await coverToggle.click().catch(() => undefined);
        } else {
            const openedLetter = await page.evaluate(clickCoverLetterToggleInPage).catch(() => false);
            if (!openedLetter) {
                const pierced = await page.$('::-p-text(Добавить сопроводительное)').catch(() => null);
                if (pierced) await pierced.click().catch(() => undefined);
            }
        }

        await page.waitForSelector(SELECTORS.COVER_LETTER_INPUT, { timeout: TIMEOUTS.SHORT * 3 }).catch(() => null);
        const coverFilled = await fillNativeValue(page, SELECTORS.COVER_LETTER_INPUT, message);
        if (!coverFilled) stage('cover letter skip', `no input · ${data.id}`);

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

        await awaitPostSubmitSettle(page);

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
            if (!src && !hasVisibleCaptcha) {
                stage('captcha', `false positive · ${data.id}`);
                outcome = { ...outcome, captcha: false };
            } else {
                broadcast.broadcast('CAPTCHA mid-apply — waiting for POST /jobs/:id/captcha');
                await debugScreenshot(page, 'screenshot-CAPTCHA-apply.png');
                const solved = await waitAndSubmitCaptchaAnswer(jobId, page, src);
                if (!solved) {
                    await saveFail(data, userId, counters, vacancyRepo, 'captcha');
                    await leaveApplySurface(page, serpUrl).catch(() => undefined);
                    return 'captcha';
                }
                await settle(TIMEOUTS.SHORT * 2);
                outcome = await detectApplyOutcomeSafe(page);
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
        if (accountRestrictMatches(bodyHint)) {
            throw new HhAccountRestrictedError('HH account restricted (mid-apply)');
        }
        await debugScreenshot(page, `screenshot-no-success-${data.id}.png`);
        await leaveApplySurface(page, serpUrl);
        await saveFail(data, userId, counters, vacancyRepo, outcome.formInvalid ? 'form_invalid' : 'no_success_marker');
        return 'fail';
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        stage('vacancy exception', `${data.id} · ${msg.slice(0, 180)}`);
        await debugScreenshot(page, 'screenshot-during.png');
        console.error('An error during the processing of a vacancy:', error);

        if (isNavContextError(error)) {
            const recovered = await recoverAfterNavContextError({
                page,
                data,
                userId,
                counters,
                vacancyRepo,
                serpUrl,
            });
            if (recovered) return recovered;
        }

        await leaveApplySurface(page, serpUrl).catch(() => undefined);
        await saveFail(data, userId, counters, vacancyRepo, `exception:${msg.replace(/\s+/g, ' ').slice(0, 96)}`).catch(
            () => undefined,
        );
        return 'fail';
    }
}
