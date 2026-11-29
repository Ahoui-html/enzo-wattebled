(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var BASE = '';

  // slug, nom, année, couleurs de la carte au hover
  var P = [
    ['carbo', 'Carbo', '2025', '#2e7d5b,#9be3b8'],
    ['voteer', 'Voteer', '2021', '#8a2be2,#e0b3ff'],
    ['stonks', 'Stonks', '2021', '#1f3bff,#8fa0ff'],
    ['utopiales', 'LES UTOPIALES', '2019', '#c2185b,#ffb3d1'],
    ['amply', 'Amply', '2019', '#ff4d2e,#ffd0a8'],
    ['wave', 'W/A/V/E', '2021', '#0077ff,#00e0ff'],
    ['chaos', 'Chaos', '2020', '#111,#ff4d2e'],
    ['raum', 'Raum#3', '2020', '#5b2eff,#ff8fd8'],
    ['offwhite', 'Off-White', '2019', '#e9e6dd,#ffb300'],
    ['runover', 'Runover Dimension', '2018', '#003d2e,#7dffb0'],
    ['drawing', 'Drawings & 3D', '—', '#2001FF,#a99bff']
  ];
  var slug = document.body.dataset.project || 'carbo';
  var i = 0;
  P.forEach(function (p, k) { if (p[0] === slug) i = k; });
  var cur = P[i], prev = P[(i + P.length - 1) % P.length], next = P[(i + 1) % P.length];
  var $id = function (s) { return document.getElementById(s); };

  // Contenu automatique (titre, navigation entre projets)
  var cat = document.body.getAttribute('data-category') || (i < 5 ? 'UX-UI Design' : i < 10 ? 'Video & Interactions' : 'Others');
  document.title = cur[1] + ' — Enzo Wattebled';
  $id('title').textContent = cur[1];
  $id('kicker').textContent = document.body.getAttribute('data-kicker') || cat;
  if ($id('mYear')) $id('mYear').textContent = cur[2];
  if ($id('mCat')) $id('mCat').textContent = cat;
  function wire(a, p) {
    if (!a) return;
    a.href = BASE + p[0] + '.html';
    a.dataset.g = p[3];
    a.dataset.label = p[1];
    a.dataset.img = 'assets/img/previews/' + p[0] + (p[0] === 'amply' ? '.png' : '.jpg');
    if (p[0] === 'amply') a.setAttribute('data-bare', ''); else a.removeAttribute('data-bare');
  }
  wire($id('prevEndA'), prev); if ($id('prevEndName')) $id('prevEndName').textContent = prev[1];
  wire($id('nextEndA'), next); $id('nextEndName').textContent = next[1];

  // Curseur, carte colorée et texte blanc dans le cercle (comme l'accueil)
  var dot = $id('dot'), peek = $id('peek'), orb = $id('orb'), lb = $id('lb');
  var mx = 0, my = 0, tx = 0, ty = 0, sy = 0;
  var gl = window.OrbGL && OrbGL.init(document.getElementById('orb'), document.getElementById('orbimg'));
  if (gl && rm) requestAnimationFrame(function () { gl.draw(-1e4, -1e4, document.getElementById('orb').getBoundingClientRect(), 0, 0); });
  var moved = false, bp = 0, fc = 0, oimg = $id('orbimg'), turb = $id('turb'), disp = $id('disp');
  var px = innerWidth / 2, py = innerHeight / 2, cx = px, cy = py, pxp = px, pyp = py;
  addEventListener('mousemove', function (e) {
    px = e.clientX; py = e.clientY;
    moved = true;
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  });
  addEventListener('scroll', function () { sy = scrollY; }, { passive: true });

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

  // Carte d'aperçu : photo du projet (assets/img/previews/<slug>.jpg) si elle existe, sinon dégradé coloré
  var imgOk = {}, peekFor = null, BAREBG = 'linear-gradient(145deg,#F2EFE9,#D9D5EC)';
  // L'aperçu s'aligne sur son bouton : Previous = bord gauche du bouton, Next = bord droit (symétrique)
  function peekX() {
    if (!peekFor) return pxp - peek.offsetWidth / 2;
    var r = peekFor.getBoundingClientRect(), w = peek.offsetWidth;
    var x = peekFor.classList.contains('fwd') ? r.right - w : r.left;
    return Math.max(16, Math.min(x, innerWidth - w - 16));
  }
  function setPeekImage(a) {
    peekFor = a;
    var src = a.dataset.img;
    if (!src) return;
    function apply() { if (peekFor === a && imgOk[src] === 1) { var bare = a.hasAttribute('data-bare'); peek.style.backgroundImage = bare ? 'url("' + src + '"),' + BAREBG : 'url("' + src + '")'; peek.style.backgroundSize = bare ? 'contain,cover' : 'cover'; peek.style.backgroundRepeat = 'no-repeat'; peek.style.backgroundPosition = 'center'; peek.textContent = ''; } }
    if (src in imgOk) { apply(); return; }
    var im = new Image();
    im.onload = function () { imgOk[src] = 1; apply(); };
    im.onerror = function () { imgOk[src] = 0; };
    im.src = src;
  }
  $('[data-peek]').forEach(function (a) {
    a.addEventListener('mouseenter', function () {
      peek.style.background = BAREBG; peek.style.color = '#30254C';
      peek.textContent = a.hasAttribute('data-bare') ? '' : a.dataset.label;
      setPeekImage(a);
      peek.classList.add('on'); dot.classList.add('big', 'proj'); setClone(a);
    });
    a.addEventListener('mouseleave', function () {
      peek.classList.remove('on'); dot.classList.remove('big', 'proj'); clearClone();
    });
  });

  $('nav a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { dot.classList.add('big', 'nav'); setClone(a); });
    a.addEventListener('mouseleave', function () { dot.classList.remove('big', 'nav'); clearClone(); });
  });
  $('[data-dot]').forEach(function (a) {
    a.addEventListener('mouseenter', function () { dot.classList.add('big', 'proj'); setClone(a); });
    a.addEventListener('mouseleave', function () { dot.classList.remove('big', 'proj'); clearClone(); });
  });

  // Visuels : parallax interne, apparition, lightbox
  var medias = $('.media'), texts = $('.text');
  medias.forEach(function (m) {
    if (m.classList.contains('scroll')) return;
    m.addEventListener('mouseenter', function () { dot.classList.add('big', 'view'); });
    m.addEventListener('mouseleave', function () { dot.classList.remove('big', 'view'); });
    m.addEventListener('click', function () { openLb(m); });
  });
  function openLb(m) {
    var w = m.querySelector('.window'), r = w.getBoundingClientRect();
    lb.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'box';
    box.style.setProperty('--ratio', (r.width / r.height).toFixed(4));
    box.appendChild(m.querySelector('.inner').cloneNode(true));
    lb.appendChild(box);
    lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false');
    dot.classList.add('big', 'view');
  }
  function closeLb() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); }
  lb.addEventListener('click', closeLb);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $('.reveal').forEach(function (el) { io.observe(el); });

  function frame() {
    tx += (mx - tx) * .07; ty += (my - ty) * .07;
    if (!rm) { try {
      orb.style.transform = 'translate3d(' + (tx * 50) + 'px,' + (ty * 50 + sy * .12) + 'px,0)';
      // Déformation du gradient au hover (repoussé)
      var or = orb.getBoundingClientRect(), odx = px - (or.left + or.width / 2), ody = py - (or.top + or.height / 2),
        od = Math.hypot(odx, ody) || 1, tg = moved ? Math.max(0, Math.min(1, 1.15 - od / (or.width * .6))) : 0;
      bp += (tg - bp) * .07;
      var now = performance.now() / 1000, br = 1 + Math.sin(now * 1.2) * .015;
      if (gl) gl.draw(px, py, or, bp, now);
      else oimg.style.transform = 'translate(' + (-odx * .12 * bp) + 'px,' + (-ody * .12 * bp) + 'px) scale(' + ((1 - .06 * bp) * br) + ')';
      if (!gl) oimg.style.filter = 'url(#warp)';
      if (!gl && ++fc % 2 === 0) {
        disp.setAttribute('scale', (8 + 40 * bp).toFixed(1));
        turb.setAttribute('baseFrequency', (.007 + .003 * Math.sin(now * .5)).toFixed(4) + ' ' + (.009 + .003 * Math.cos(now * .4)).toFixed(4));
      }
      var vh = innerHeight;
      medias.forEach(function (m) {
        var w = m.querySelector('.window'), r = w.getBoundingClientRect();
        if (m.classList.contains('draw')) return;
        if (r.bottom < -100 || r.top > vh + 100) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh, sp = +m.dataset.speed || 1;
        var t = Math.max(-.1, Math.min(.1, -p * .1 * sp)) * r.height;
        m.querySelector('.inner').style.transform = 'translate3d(0,' + t.toFixed(1) + 'px,0)';
      });
      // Parallax au scroll : chaque visuel dérive à sa propre vitesse (data-speed), les blocs de texte à contre-courant
      var k = innerWidth < 760 ? .55 : 1;
      medias.forEach(function (m) {
        if (m.classList.contains('draw')) return;
        var r = m.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        var sp = +m.dataset.speed || 1, p = Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - vh / 2) / vh));
        m.style.translate = '0 ' + (p * (70 + (1 - sp) * 170) * k).toFixed(1) + 'px';
      });
      texts.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        var p = Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - vh / 2) / vh));
        s.style.translate = '0 ' + (-p * 38 * k).toFixed(1) + 'px';
      });
    } catch (err) { } }
    cx += (px - cx) * .3; cy += (py - cy) * .3;
    dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; if (window.OrbGL) OrbGL.tint(dot, orb, cx, cy);
    pxp += (px - pxp) * .12; pyp += (py - pyp) * .12;
    peek.style.transform = 'translate(' + peekX() + 'px,' + Math.max(8, pyp - peek.offsetHeight - 28 + (pxp - px) * -.1) + 'px) rotate(' + ((px - pxp) * .05) + 'deg)';
    if (cloneSrc.length) placeClone();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
