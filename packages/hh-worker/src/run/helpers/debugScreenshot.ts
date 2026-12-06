import type { Page } from 'puppeteer';

/** Debug page dumps to cwd. Off by default — set HH_DEBUG_SCREENSHOTS=1. */
export function isDebugScreenshotsEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
    const raw = (env.HH_DEBUG_SCREENSHOTS || '').trim().toLowerCase();
    return raw === '1' || raw === 'true' || raw === 'yes';
}

export async function debugScreenshot(page: Page, fileName: string): Promise<void> {
    if (!isDebugScreenshotsEnabled()) return;
    await page.screenshot({ path: fileName }).catch(() => undefined);
}
