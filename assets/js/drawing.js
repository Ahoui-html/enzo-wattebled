(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var host = location.hostname;
  var local = !host || /github\.io$|^localhost$|^127\./.test(host);
  var BASE = local ? 'assets/img/drawing/' : 'https://ahoui-html.github.io/enzo-wattebled/assets/img/drawing/';
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.draw'));
  tiles.forEach(function (t) {
    var img = t.querySelector('img');
    img.addEventListener('load', function () { t.classList.add('loaded'); });
    img.addEventListener('error', function () { t.classList.add('err'); t.querySelector('.window').dataset.name = img.dataset.f; });
    img.src = BASE + img.dataset.f;
  });
  if (rm || matchMedia('(max-width:760px)').matches) return;
  // Parallax marqué : chaque dessin a sa vitesse (certains dérivent à contresens), avec inertie
  var cur = tiles.map(function () { return 0; });
  function loop() {
    var vh = innerHeight;
    tiles.forEach(function (t, k) {
      var r = t.getBoundingClientRect(), off = cur[k];
      var base = r.top - off + r.height / 2;
      if (base - vh / 2 < -vh * 1.5 || base - vh / 2 > vh * 1.5) return;
      var p = (base - vh / 2) / vh, target = p * (+t.dataset.s || 0) * 240;
      cur[k] += (target - cur[k]) * .09;
      t.style.transform = 'translate3d(0,' + cur[k].toFixed(1) + 'px,0)';
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
