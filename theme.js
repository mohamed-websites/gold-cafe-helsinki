try { if (localStorage.getItem('gc-theme') === 'light') document.documentElement.setAttribute('data-theme', 'light'); } catch (e) {}
// Note when the visitor first scrolls or taps, even before app.js has loaded (app.js uses it for #links).
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) {
  addEventListener(ev, function () { window.gcVisitorMoved = true; }, { passive: true, once: true });
});
