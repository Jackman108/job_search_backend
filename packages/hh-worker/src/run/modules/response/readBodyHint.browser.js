/**
 * Short body text for outcome / already-applied checks.
 * Plain JS — no tsx `__name`.
 */
module.exports = function readBodyHintInPage() {
    return ((document.body && document.body.innerText) || '').replace(/\s+/g, ' ').slice(0, 400);
};
