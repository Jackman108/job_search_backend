/**
 * Prefer top vacancy-response link when popup submit is not visible.
 * Plain JS — no tsx `__name` (page.evaluate).
 */
module.exports = function clickResponseLinkTopInPage(selectors) {
    function visible(el) {
        if (!el) return false;
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return el.getClientRects().length > 0;
    }
    var hasPopup = visible(document.querySelector(selectors.RESPONSE_SUBMIT));
    var top = document.querySelector(selectors.RESPONSE_LINK_TOP);
    if (top && visible(top) && !hasPopup) top.click();
};
