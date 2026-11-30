/* =========================================================
   Cashflow Compass — colour theme (auto / light / dark)

   Loaded from <head>, before the inline stylesheet, by index.html and
   guide.html. A file rather than an inline script because the deployed
   Content-Security-Policy is script-src 'self'.

   The choice lives in localStorage under "theme" and on <html data-theme>;
   "auto" removes both and the page follows the operating system. Nothing
   here touches the budget data or the network.

   Anything that bakes colours in when it draws (the charts) listens for
   the "themechange" event on window, fired on a toggle click and when the
   OS setting flips while on auto.
   ========================================================= */
(function () {
    var root = document.documentElement;

    // First, and synchronously: apply a saved choice before anything paints.
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
    } catch (e) { /* storage blocked: stay on auto */ }

    function mode() {
        var t = root.getAttribute('data-theme');
        return t === 'light' || t === 'dark' ? t : 'auto';
    }

    function paint() {
        var m = mode();
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            var btn = buttons[i];
            var prefix = btn.hasAttribute('data-theme-prefix') ? btn.getAttribute('data-theme-prefix') : 'Theme: ';
            var label = btn.querySelector('[data-theme-label]') || btn;
            label.textContent = prefix + m;
            btn.setAttribute('aria-label', 'Colour theme: ' + m + '. Click to change');
        }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
            if (bg) meta.setAttribute('content', bg);
        }
    }

    function announce() {
        paint();
        window.dispatchEvent(new CustomEvent('themechange', { detail: { mode: mode() } }));
    }

    function cycle() {
        var next = { auto: 'light', light: 'dark', dark: 'auto' }[mode()];
        if (next === 'auto') root.removeAttribute('data-theme');
        else root.setAttribute('data-theme', next);
        try {
            if (next === 'auto') localStorage.removeItem('theme');
            else localStorage.setItem('theme', next);
        } catch (e) { /* private mode: the choice lasts for this page only */ }
        announce();
    }

    function wire() {
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) buttons[i].addEventListener('click', cycle);
        paint();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
    else wire();

    if (typeof window.matchMedia === 'function') {
        var mq = window.matchMedia('(prefers-color-scheme: light)');
        var onChange = function () { if (mode() === 'auto') announce(); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
    }
})();
