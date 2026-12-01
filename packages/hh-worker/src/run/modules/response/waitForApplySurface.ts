import { Page } from 'puppeteer';
import { SELECTORS, TIMEOUTS } from '@market-hunter/hh-worker/config';

/** Resolve true on first success; false when all miss or deadline hits. */
function firstTrue(probes: Promise<boolean>[], timeoutMs: number): Promise<boolean> {
    return new Promise((resolve) => {
        let pending = probes.length;
        if (pending === 0) {
            resolve(false);
            return;
        }
        let settled = false;
        const finish = (value: boolean) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(value);
        };
        const timer = setTimeout(() => finish(false), timeoutMs);
        for (const probe of probes) {
            probe.then(
                (hit) => {
                    if (hit) finish(true);
                    else if (--pending === 0) finish(false);
                },
                () => {
                    if (--pending === 0) finish(false);
                },
            );
        }
    });
}

/**
 * After «Откликнуться», Magritte may take a beat to mount letter / submit / questions.
 * Returns false if the vacancy page still looks untouched (CTA only).
 *
 * Magritte 2026 mounts the response UI in a closed shadow tree often enough that
 * `document.querySelector` / `body.innerText` miss it — Puppeteer text selectors
 * (`::-p-text`) pierce shadow roots, so race those with the light-DOM probe.
 */
export async function waitForApplySurface(page: Page, timeout = TIMEOUTS.MODAL): Promise<boolean> {
    const lightDom = page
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
        .then(() => true)
        .catch(() => false);

    // Shadow-piercing text probes (Puppeteer 22 `::-p-text`).
    const shadowTexts = [
        'Отклик на вакансию',
        'Добавить сопроводительное',
        'Резюме для отклика',
        'Сопроводительное письмо',
    ].map((text) =>
        page
            .waitForSelector(`::-p-text(${text})`, { timeout, visible: true })
            .then(() => true)
            .catch(() => false),
    );

    return firstTrue([lightDom, ...shadowTexts], timeout + 500);
}
