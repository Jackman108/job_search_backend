/**
 * Magritte submit disabled check.
 * Plain JS — no tsx `__name`.
 */
module.exports = function isSubmitDisabledInPage(selectors) {
    var submitSel = [selectors.RESPONSE_LINK_NO_QUESTIONS]
        .concat(
            selectors.RESPONSE_SUBMIT.split(',').map(function (s) {
                return s.trim();
            }),
        )
        .join(', ');
    var submit = document.querySelector(submitSel);
    if (!submit) return false;
    return (
        submit.hasAttribute('disabled') ||
        submit.getAttribute('aria-disabled') === 'true' ||
        submit.classList.contains('disabled')
    );
};
