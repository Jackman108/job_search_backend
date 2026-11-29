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
    // Short per-probe budget: first hit returns immediately; misses must not stack 8s×4.
    const pierceBudget = Math.min(2_500, Math.max(1_200, Math.floor(timeout / 6)));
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

    const remaining = Math.max(2_000, timeout - pierceBudget * pierceTexts.length);
    return lightDomApplySurface(page, remaining);
}
