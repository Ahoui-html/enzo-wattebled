/* Navigation clavier : flèches, Page ↑/↓, Espace, Début/Fin — défilement fluide */
(function () {
  var tgt = null, raf = 0;
  function max() { return document.documentElement.scrollHeight - innerHeight; }
  function step() {
    if (tgt == null) { raf = 0; return; }
    var y = scrollY, d = tgt - y;
    if (Math.abs(d) < .5) { scrollTo({ top: tgt, behavior: 'instant' }); tgt = null; raf = 0; return; }
    scrollTo({ top: y + d * .18, behavior: 'instant' });
    raf = requestAnimationFrame(step);
  }
  function to(y) {
    tgt = Math.max(0, Math.min(max(), y));
    if (!raf) raf = requestAnimationFrame(step);
  }
  addEventListener('wheel', function () { tgt = null; }, { passive: true });
  addEventListener('touchstart', function () { tgt = null; }, { passive: true });
  addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target, tag = t && t.tagName;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable)) return;
    var lb = document.getElementById('lb');
    if (lb && lb.classList.contains('on')) return;
    if (max() <= 0) return;
    var k = e.key, base = tgt == null ? scrollY : tgt, h = innerHeight;
    if (k === 'ArrowDown') to(base + 120);
    else if (k === 'ArrowUp') to(base - 120);
    else if (k === 'PageDown') to(base + h * .85);
    else if (k === 'PageUp') to(base - h * .85);
    else if (k === ' ' && tag !== 'A' && tag !== 'BUTTON') to(base + (e.shiftKey ? -1 : 1) * h * .85);
    else if (k === 'Home') to(0);
    else if (k === 'End') to(max());
    else return;
    e.preventDefault();
  });
})();
