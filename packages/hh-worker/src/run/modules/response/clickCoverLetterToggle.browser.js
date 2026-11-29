/**
 * Magritte cover-letter CTA without stable data-qa.
 * Plain JS — no tsx `__name` (page.evaluate).
 */
module.exports = function clickCoverLetterToggleInPage() {
    function norm(el) {
        return (el.textContent || '').replace(/\s+/g, ' ').trim();
    }
    var nodes = Array.from(document.querySelectorAll('a, button, [role="button"], span'));
    var hit = nodes.find(function (el) {
        return /^Добавить сопроводительн/i.test(norm(el));
    });
    if (!hit) {
        var letterLabel = nodes.find(function (el) {
            return /^Сопроводительное письмо$/i.test(norm(el));
        });
        var root = (letterLabel && (letterLabel.closest('section, form, div') || letterLabel.parentElement)) || null;
        if (root) {
            hit = Array.from(root.querySelectorAll('a, button, [role="button"], span')).find(function (el) {
                return /^Добавить$/i.test(norm(el));
            });
        }
    }
    if (hit) hit.click();
    return Boolean(hit);
};
