/**
 * Light-DOM Magritte apply surface probe for waitForFunction.
 * Plain JS — no tsx `__name`.
 */
module.exports = function applySurfaceLightDomInPage(sels) {
    function visible(el) {
        if (!el) return false;
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
        return el.getClientRects().length > 0;
    }
    if (visible(document.querySelector(sels.COVER_LETTER_INPUT))) return true;
    if (visible(document.querySelector(sels.COVER_LETTER_TOGGLE))) return true;
    if (visible(document.querySelector(sels.RESPONSE_LINK_NO_QUESTIONS))) return true;
    if (visible(document.querySelector(sels.RESPONSE_SUBMIT))) return true;
    if (visible(document.querySelector(sels.EMPLOYER_QUESTION))) return true;
    if (visible(document.querySelector(sels.HIDDEN_RESUME_WARNING))) return true;

    var path = location.pathname || '';
    if (/vacancy_response|applicant\/vacancy_response/i.test(path)) return true;

    var dialogs = Array.from(
        document.querySelectorAll(
            '[role="dialog"], [data-qa*="response-popup"], [data-qa*="vacancy-response"], [class*="magritte"] [class*="modal"], [class*="Modal"]',
        ),
    );
    for (var i = 0; i < dialogs.length; i++) {
        var d = dialogs[i];
        if (!visible(d)) continue;
        var t = (d.textContent || '').replace(/\s+/g, ' ');
        if (/Отклик на вакансию|Добавить сопроводительн|Резюме для отклика|Выберите резюме/i.test(t)) return true;
    }

    var body = (document.body && document.body.innerText) || '';
    if (/уже\s+откликались|Вы\s+откликнулись|Отклик\s+отправлен/i.test(body)) return true;
    if (/Отклик на вакансию/i.test(body) && /Резюме для отклика|Сопроводительн|Добавить сопроводительн/i.test(body)) {
        return true;
    }
    return false;
};
