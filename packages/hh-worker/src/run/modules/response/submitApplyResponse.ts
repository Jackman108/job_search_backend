import { createRequire } from 'node:module';
import { Page } from 'puppeteer';
import { SELECTORS } from '@market-hunter/hh-worker/config';
import { scrollToElementIfNotFound } from '../../helpers/scrollToElementIfNotFound.js';

const require = createRequire(import.meta.url);
const clickVisibleInPage = require('./clickVisible.browser.js') as (sel: string) => boolean;
const clickDialogOtkliknutsyaInPage = require('./clickDialogOtkliknutsya.browser.js') as () => boolean;

/**
 * Prefer Magritte «без вопросов» link, then popup/page RESPONSE_SUBMIT variants.
 * Prefer DOM evaluate clicks — ElementHandle.click often hits detached Magritte nodes.
 * Browser callbacks stay in `.browser.js` — tsx must not inject `__name` into page.evaluate.
 */
export async function submitApplyResponse(page: Page): Promise<boolean> {
    const viaNoQuestions = await page
        .evaluate(clickVisibleInPage, SELECTORS.RESPONSE_LINK_NO_QUESTIONS)
        .catch(() => false);
    if (viaNoQuestions) return true;

    const viaEvaluate = await page.evaluate(clickVisibleInPage, SELECTORS.RESPONSE_SUBMIT).catch(() => false);
    if (viaEvaluate) return true;

    const submit = await scrollToElementIfNotFound(page, SELECTORS.RESPONSE_SUBMIT);
    if (submit) {
        const box = await submit.boundingBox().catch(() => null);
        if (box) {
            await submit.click().catch(() => undefined);
            return true;
        }
    }

    const viaDialog = await page.evaluate(clickDialogOtkliknutsyaInPage).catch(() => false);
    if (viaDialog) return true;

    try {
        await page.locator('::-p-text(Откликнуться)').setTimeout(5_000).click({ delay: 20 });
        return true;
    } catch {
        return false;
    }
}
