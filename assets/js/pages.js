(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var $id = function (s) { return document.getElementById(s); };

  var dot = $id('dot'), orb = $id('orb'), oimg = $id('orbimg'), turb = $id('turb'), disp = $id('disp');
  var gl = window.OrbGL && OrbGL.init(document.getElementById('orb'), document.getElementById('orbimg'));
  if (gl && rm) requestAnimationFrame(function () { gl.draw(-1e4, -1e4, document.getElementById('orb').getBoundingClientRect(), 0, 0); });
  var mx = 0, my = 0, tx = 0, ty = 0, sy = 0, moved = false, bp = 0, fc = 0;
  var px = innerWidth / 2, py = innerHeight / 2, cx = px, cy = py;
  addEventListener('mousemove', function (e) {
    px = e.clientX; py = e.clientY; moved = true;
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  });
  addEventListener('scroll', function () { sy = scrollY; }, { passive: true });

  // Cercle bleu avec texte blanc au hover des boutons et liens
  var cloneSrc = [], clones = [];
  function setClone(a) {
    cloneSrc = $('[data-cl]', a); if (!cloneSrc.length) cloneSrc = [a];
    cloneSrc.forEach(function (src, k) {
      var cs = getComputedStyle(src), c = clones[k];
      if (!c) {
        c = clones[k] = document.createElement('span');
        c.style.cssText = 'position:absolute;left:0;top:0;display:block;white-space:nowrap;color:#fff;pointer-events:none';
        dot.appendChild(c);
      }
      c.textContent = src.textContent;
      c.style.font = cs.font; c.style.letterSpacing = cs.letterSpacing;
      c.style.textTransform = cs.textTransform; c.style.lineHeight = cs.lineHeight;
      c.style.opacity = 1;
    });
    for (var k = cloneSrc.length; k < clones.length; k++) clones[k].style.opacity = 0;
  }
  function clearClone() { cloneSrc = []; clones.forEach(function (c) { c.style.opacity = 0; }); }
  function placeClone() {
    var d = dot.getBoundingClientRect();
    cloneSrc.forEach(function (src, k) {
      var r = src.getBoundingClientRect();
      clones[k].style.transform = 'translate(' + (r.left - d.left) + 'px,' + (r.top - d.top) + 'px)';
    });
  }
  $('nav a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { dot.classList.add('big', 'nav'); setClone(a); });
    a.addEventListener('mouseleave', function () { dot.classList.remove('big', 'nav'); clearClone(); });
  });
  $('[data-dot]').forEach(function (a) {
    a.addEventListener('mouseenter', function () { dot.classList.add('big', 'proj'); dot.classList.toggle('inv', a.classList.contains('white')); setClone(a); });
    a.addEventListener('mouseleave', function () { dot.classList.remove('big', 'proj', 'inv'); clearClone(); });
  });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .1 });
  $('.reveal').forEach(function (el, i) { el.style.transitionDelay = (i % 6) * 70 + 'ms'; io.observe(el); });

  var para = $('[data-parallax]');

  function frame() {
    tx += (mx - tx) * .07; ty += (my - ty) * .07;
    if (!rm) {
      orb.style.transform = 'translate3d(' + (tx * 50) + 'px,' + (ty * 50 + sy * .12) + 'px,0)';
      // Déformation du gradient au hover : repoussé, bords qui ondulent
      var r = orb.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2),
        d = Math.hypot(dx, dy) || 1, t = moved ? Math.max(0, Math.min(1, 1.15 - d / (r.width * .6))) : 0;
      bp += (t - bp) * .07;
      var now = performance.now() / 1000, br = 1 + Math.sin(now * 1.2) * .015;
      if (gl) gl.draw(px, py, r, bp, now);
      else oimg.style.transform = 'translate(' + (-dx * .12 * bp) + 'px,' + (-dy * .12 * bp) + 'px) scale(' + ((1 - .06 * bp) * br) + ')';
      if (!gl && ++fc % 2 === 0) {
        disp.setAttribute('scale', (8 + 40 * bp).toFixed(1));
        turb.setAttribute('baseFrequency', (.007 + .003 * Math.sin(now * .5)).toFixed(4) + ' ' + (.009 + .003 * Math.cos(now * .4)).toFixed(4));
      }
      // Parallax de la photo
      para.forEach(function (f) {
        var w = f.querySelector('.window'), wr = w.getBoundingClientRect();
        if (wr.bottom < -100 || wr.top > innerHeight + 100) return;
        var p = (wr.top + wr.height / 2 - innerHeight / 2) / innerHeight;
        var ty2 = Math.max(-.1, Math.min(.1, -p * .1)) * wr.height;
        f.querySelector('.inner').style.transform = 'translate3d(0,' + ty2.toFixed(1) + 'px,0)';
      });
    }
    cx += (px - cx) * .3; cy += (py - cy) * .3;
    dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; if (window.OrbGL) OrbGL.tint(dot, orb, cx, cy);
    if (cloneSrc.length) placeClone();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
