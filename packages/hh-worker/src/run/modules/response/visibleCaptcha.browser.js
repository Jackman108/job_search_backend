/**
 * Visible Magritte captcha image/input check.
 * Plain JS — no tsx `__name`.
 */
module.exports = function visibleCaptchaInPage(sels) {
    function visible(el) {
        if (!el) return false;
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return el.getClientRects().length > 0;
    }
    var imgs = Array.from(document.querySelectorAll(sels.CAPTCHA_IMAGE));
    for (var i = 0; i < imgs.length; i++) {
        if (visible(imgs[i])) return true;
    }
    return visible(document.querySelector(sels.CAPTCHA_INPUT));
};
