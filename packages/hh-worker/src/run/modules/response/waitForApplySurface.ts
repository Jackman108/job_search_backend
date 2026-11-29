import { Page } from 'puppeteer';
import { SELECTORS, TIMEOUTS } from '@market-hunter/hh-worker/config';

/**
 * After «Откликнуться», Magritte may take a beat to mount letter / submit / questions.
 * Returns false if the vacancy page still looks untouched (CTA only).
 *
 * Magritte 2026 ships both a popup (often without role=dialog) and a full-page
 * `/applicant/vacancy_response*` form — detect both, not only data-qa.
 */
export async function waitForApplySurface(page: Page, timeout = TIMEOUTS.MODAL): Promise<boolean> {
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

                // Magritte response popup — may omit role=dialog / stable data-qa.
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

                // Full-page Magritte apply form (not a dialog).
                if (
                    /Отклик на вакансию/i.test(body) &&
                    /Резюме для отклика|Сопроводительн|Добавить сопроводительн/i.test(body)
                ) {
                    return true;
                }

                // Visible cover-letter CTA without data-qa (popup or page).
                const nodes = Array.from(document.querySelectorAll('a, button, [role="button"], span'));
                for (const el of nodes) {
                    if (!visible(el)) continue;
                    const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
                    if (/^Добавить сопроводительн/i.test(t)) return true;
                }
                return false;
            },
            { timeout },
            SELECTORS,
        )
        .catch(() => null);
    return Boolean(handle);
}
