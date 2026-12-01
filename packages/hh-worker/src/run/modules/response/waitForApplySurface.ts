import { Page } from 'puppeteer';
import { SELECTORS, TIMEOUTS } from '@market-hunter/hh-worker/config';

async function lightDomApplySurface(page: Page, timeout: number): Promise<boolean> {
    const handle = await page
        .waitForFunction(
            (sels) => {
                const visible = (el: Element | null) => {
                    if (!el) return false;
                    const style = window.getComputedStyle(el);
                    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
                        return false;
                    }
                    return el.getClientRects().length > 0;
                };
                if (visible(document.querySelector(sels.COVER_LETTER_INPUT))) return true;
                if (visible(document.querySelector(sels.COVER_LETTER_TOGGLE))) return true;
                if (visible(document.querySelector(sels.RESPONSE_LINK_NO_QUESTIONS))) return true;
                if (visible(document.querySelector(sels.RESPONSE_SUBMIT))) return true;
                if (visible(document.querySelector(sels.EMPLOYER_QUESTION))) return true;
                if (visible(document.querySelector(sels.HIDDEN_RESUME_WARNING))) return true;

                const path = location.pathname || '';
                if (/vacancy_response|applicant\/vacancy_response/i.test(path)) return true;

                const dialogs = Array.from(
                    document.querySelectorAll(
                        '[role="dialog"], [data-qa*="response-popup"], [data-qa*="vacancy-response"], [class*="magritte"] [class*="modal"], [class*="Modal"]',
                    ),
                );
                for (const d of dialogs) {
                    if (!visible(d)) continue;
                    const t = (d.textContent || '').replace(/\s+/g, ' ');
                    if (/Отклик на вакансию|Добавить сопроводительн|Резюме для отклика|Выберите резюме/i.test(t)) {
                        return true;
                    }
                }

                const body = document.body?.innerText || '';
                if (/уже\s+откликались|Вы\s+откликнулись|Отклик\s+отправлен/i.test(body)) return true;
                if (
                    /Отклик на вакансию/i.test(body) &&
                    /Резюме для отклика|Сопроводительн|Добавить сопроводительн/i.test(body)
                ) {
                    return true;
                }
                return false;
            },
            { timeout },
            SELECTORS,
        )
        .catch(() => null);
    return Boolean(handle);
}

/**
 * After «Откликнуться», Magritte may take a beat to mount letter / submit / questions.
 *
 * Prefer sequential shadow-piercing text probes (`::-p-text`) — Magritte often mounts
 * the response UI in a closed shadow tree. Avoid racing many long waits (they fight
 * the next page.evaluate/click and show up as vacancy `exception`).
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
