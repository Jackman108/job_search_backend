import { createRequire } from 'node:module';
import { Page } from 'puppeteer';
import { APPLY_SUCCESS_RE, SELECTORS } from '@market-hunter/hh-worker/config';

export type ApplyPreflightReason = 'already' | 'hidden_resume' | 'employer_questions' | 'disabled_submit' | null;

export type ApplyDetectResult = {
    success: boolean;
    captcha: boolean;
    formInvalid: boolean;
};

const require = createRequire(import.meta.url);
const detectEarlyPreflightInPage = require('./detectEarlyPreflight.browser.js') as (
    selectors: typeof SELECTORS,
    successReSource: string,
) => ApplyPreflightReason;
const detectApplyOutcomeInPage = require('./detectApplyOutcome.browser.js') as (
    selectors: typeof SELECTORS,
    successReSource: string,
) => ApplyDetectResult;
const isSubmitDisabledInPage = require('./isSubmitDisabled.browser.js') as (selectors: typeof SELECTORS) => boolean;

/** Primary success signal used by live Magritte applies. */
export function isApplySuccessText(bodyText: string): boolean {
    return APPLY_SUCCESS_RE.test(bodyText);
}

export function isCaptchaText(text: string): boolean {
    return /капч/i.test(text);
}

/** Early gates before cover fill — do not treat empty letter as a skip. */
export async function detectEarlyPreflight(page: Page): Promise<ApplyPreflightReason> {
    return page.evaluate(detectEarlyPreflightInPage, SELECTORS, APPLY_SUCCESS_RE.source);
}

export async function isSubmitDisabled(page: Page): Promise<boolean> {
    return page.evaluate(isSubmitDisabledInPage, SELECTORS);
}

export async function detectApplyOutcome(page: Page): Promise<ApplyDetectResult> {
    return page.evaluate(detectApplyOutcomeInPage, SELECTORS, APPLY_SUCCESS_RE.source);
}
