/**
 * Native value setter for Magritte controlled inputs.
 * Plain JS — no tsx `__name`.
 */
module.exports = function fillNativeValueInPage(sel, text) {
    var el = document.querySelector(sel);
    if (!el) return false;
    var proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    if (!desc || !desc.set) return false;
    desc.set.call(el, text);
    el.dispatchEvent(new InputEvent('input', { bubbles: true }));
    return true;
};
