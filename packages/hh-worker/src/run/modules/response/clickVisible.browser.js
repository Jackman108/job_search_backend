/**
 * Click first visible node matching a CSS selector.
 * Plain JS — no tsx `__name` (page.evaluate).
 */
module.exports = function clickVisibleInPage(sel) {
    var nodes = Array.from(document.querySelectorAll(sel));
    for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
        if (!el.getClientRects().length) continue;
        el.click();
        return true;
    }
    return false;
};
