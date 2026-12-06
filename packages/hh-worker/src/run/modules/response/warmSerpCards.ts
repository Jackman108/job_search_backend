import type { Page } from 'puppeteer';

/**
 * Magritte SERP virtualizes cards — scroll the page once so announce counts
 * see more than the first viewport before the apply loop starts.
 */
export async function warmSerpCards(page: Page): Promise<void> {
    await page
        .evaluate(async () => {
            const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
            const maxY = Math.max(
                document.documentElement?.scrollHeight ?? 0,
                document.body?.scrollHeight ?? 0,
                window.innerHeight * 4,
            );
            const step = Math.max(200, Math.floor(window.innerHeight * 0.85));
            for (let y = 0; y < maxY; y += step) {
                window.scrollTo(0, y);
                await sleep(100);
            }
            window.scrollTo(0, 0);
            await sleep(80);
        })
        .catch(() => undefined);
}
