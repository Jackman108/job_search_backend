import { createRequire } from 'node:module';
import { Page } from 'puppeteer';

const require = createRequire(import.meta.url);
const fillNativeValueInPage = require('./fillNativeValue.browser.js') as (sel: string, text: string) => boolean;

/**
 * Magritte/React inputs often ignore ElementHandle.type — set via native
 * value setter + InputEvent('input') so controlled components update.
 * Browser callback in `.browser.js` — avoid tsx `__name` in page.evaluate.
 */
export async function fillNativeValue(page: Page, selector: string, value: string): Promise<boolean> {
    return page.evaluate(fillNativeValueInPage, selector, value);
}
