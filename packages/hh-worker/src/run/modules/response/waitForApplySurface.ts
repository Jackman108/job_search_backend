import { createRequire } from 'node:module';
import { Page } from 'puppeteer';
import { SELECTORS, TIMEOUTS } from '@market-hunter/hh-worker/config';

const require = createRequire(import.meta.url);
const applySurfaceLightDomInPage = require('./applySurfaceLightDom.browser.js') as (sels: typeof SELECTORS) => boolean;

async function lightDomApplySurface(page: Page, timeout: number): Promise<boolean> {
    const handle = await page.waitForFunction(applySurfaceLightDomInPage, { timeout }, SELECTORS).catch(() => null);
    return Boolean(handle);
}

/**
 * After «Откликнуться», Magritte may take a beat to mount letter / submit / questions.
 *
 * Prefer sequential shadow-piercing text probes (`::-p-text`) — Magritte often mounts
 * the response UI in a closed shadow tree. Light-DOM probe uses plain `.browser.js`
 * so tsx does not inject `__name` into the page context.
 */
export async function waitForApplySurface(page: Page, timeout = TIMEOUTS.MODAL): Promise<boolean> {
    const pierceBudget = Math.min(8_000, Math.max(2_000, Math.floor(timeout / 2)));
    const pierceTexts = [
        'Отклик на вакансию',
        'Добавить сопроводительное',
        'Резюме для отклика',
        'Сопроводительное письмо',
    ];
    for (const text of pierceTexts) {
        const hit = await page
            .waitForSelector(`::-p-text(${text})`, { timeout: pierceBudget, visible: true })
            .then(() => true)
            .catch(() => false);
        if (hit) return true;
    }

    const remaining = Math.max(3_000, timeout - pierceBudget);
    return lightDomApplySurface(page, remaining);
}
