/**
 * Magritte dialog CTA «Откликнуться» without RESPONSE_SUBMIT qa.
 * Plain JS — no tsx `__name`.
 */
module.exports = function clickDialogOtkliknutsyaInPage() {
    function visible(el) {
        if (!el) return false;
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
        return el.getClientRects().length > 0;
    }
    var dialogs = Array.from(
        document.querySelectorAll('[role="dialog"], [data-qa*="response-popup"], [data-qa*="vacancy-response"]'),
    );
    for (var d = 0; d < dialogs.length; d++) {
        if (!visible(dialogs[d])) continue;
        var nodes = Array.from(dialogs[d].querySelectorAll('a, button, [role="button"]'));
        for (var i = 0; i < nodes.length; i++) {
            var text = (nodes[i].textContent || '').replace(/\s+/g, ' ').trim();
            if (text !== 'Откликнуться' && !/^Откликнуться\b/i.test(text)) continue;
            if (!visible(nodes[i])) continue;
            nodes[i].click();
            return true;
        }
    }
    return false;
};
