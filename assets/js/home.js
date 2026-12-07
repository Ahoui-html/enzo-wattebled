(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var orb = document.getElementById('orb'), oimg = document.getElementById('orbimg'),
      turb = document.getElementById('turb'), disp = document.getElementById('disp'),
      title = document.getElementById('title'), dot = document.getElementById('dot'), peek = document.getElementById('peek');
  var gl = window.OrbGL && OrbGL.init(document.getElementById('orb'), document.getElementById('orbimg'));
  if (gl && rm) requestAnimationFrame(function () { gl.draw(-1e4, -1e4, document.getElementById('orb').getBoundingClientRect(), 0, 0); });
  // Retour sur l'accueil après une première visite : on arrive sur la liste des projets, pas tout en haut
  try {
    var nv = performance.getEntriesByType('navigation')[0], nt = nv && nv.type;
    var jump = function () {
      var sec = document.querySelector('section');
      if (sec) scrollTo({ top: Math.max(0, sec.offsetTop - 40), behavior: 'instant' });
    };
    if (sessionStorage.getItem('homeSeen') && !location.hash && nt !== 'reload') {
      if (nt === 'back_forward') setTimeout(function () { if (scrollY < 10) jump(); }, 60);
      else jump();
    }
    sessionStorage.setItem('homeSeen', '1');
  } catch (e) {}
  var mx = 0, my = 0, tx = 0, ty = 0, sy = 0, moved = false, bp = 0, fc = 0;
  var px = innerWidth / 2, py = innerHeight / 2, cx = px, cy = py, pxp = px, pyp = py;

  addEventListener('mousemove', function (e) {
    mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
    px = e.clientX; py = e.clientY; moved = true;
  });
  addEventListener('scroll', function () { sy = scrollY; }, { passive: true });

  // Cercle bleu + texte blanc au survol d'un projet
  var cloneSrc = [], clones = [];
  function setClone(a) {
    cloneSrc = a.querySelector('em') ? [a.querySelector('em'), a.querySelector('span')] : [a];
    cloneSrc.forEach(function (src, i) {
      var cs = getComputedStyle(src), c = clones[i];
      if (!c) {
        c = clones[i] = document.createElement('span');
        c.style.cssText = 'position:absolute;left:0;top:0;display:block;white-space:nowrap;color:#fff;pointer-events:none';
        dot.appendChild(c);
      }
      c.textContent = src.textContent;
      c.style.font = cs.font; c.style.letterSpacing = cs.letterSpacing;
      c.style.textTransform = cs.textTransform; c.style.lineHeight = cs.lineHeight; c.style.opacity = 1;
    });
  }
  function clearClone() { cloneSrc = []; clones.forEach(function (c) { c.style.opacity = 0; }); }
  function placeClone() {
    var d = dot.getBoundingClientRect();
    cloneSrc.forEach(function (src, i) {
      var r = src.getBoundingClientRect();
      clones[i].style.transform = 'translate(' + (r.left - d.left) + 'px,' + (r.top - d.top) + 'px)';
    });
  }

  function frame() {
    tx += (mx - tx) * .07; ty += (my - ty) * .07;
    if (!rm) {
      // Gradient : parallax + déformation repoussée par la souris
      orb.style.transform = 'translate3d(' + (tx * 50) + 'px,' + (ty * 50 + sy * .3) + 'px,0)';
      var r = orb.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2),
        dist = Math.hypot(dx, dy) || 1, t = moved ? Math.max(0, Math.min(1, 1.15 - dist / (r.width * .6))) : 0;
      bp += (t - bp) * .07;
      var now = performance.now() / 1000, br = 1 + Math.sin(now * 1.2) * .015;
      if (gl) gl.draw(px, py, r, bp, now);
      else oimg.style.transform = 'translate(' + (-dx * .12 * bp) + 'px,' + (-dy * .12 * bp) + 'px) scale(' + ((1 - .06 * bp) * br) + ')';
      if (!gl && ++fc % 2 === 0) {
        disp.setAttribute('scale', (8 + 40 * bp).toFixed(1));
        turb.setAttribute('baseFrequency', (.007 + .003 * Math.sin(now * .5)).toFixed(4) + ' ' + (.009 + .003 * Math.cos(now * .4)).toFixed(4));
      }
      title.style.transform = 'translate3d(0,' + (sy * .25) + 'px,0)';
      title.style.opacity = Math.max(0, 1 - sy / (innerHeight * .9));
    }
    cx += (px - cx) * .3; cy += (py - cy) * .3;
    dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; if (window.OrbGL) OrbGL.tint(dot, document.getElementById('orb'), cx, cy);
    pxp += (px - pxp) * .28; pyp += (py - pyp) * .28;
    if (peekFor) { var ph = peek.offsetHeight, py2 = Math.max(16, Math.min(pyp - ph / 2, innerHeight - ph - 16)); peek.style.transform = 'translate(' + Math.min(pxp + 34, innerWidth - peek.offsetWidth - 16) + 'px,' + py2 + 'px)'; }
    if (cloneSrc.length) placeClone();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Carte colorée au survol des projets
  // Carte d'aperçu : photo du projet (assets/img/previews/<slug>.jpg) si elle existe, sinon dégradé coloré
  var imgOk = {}, peekFor = null, BAREBG = 'linear-gradient(145deg,#F2EFE9,#D9D5EC)';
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
  $('.list a').forEach(function (a) {
    a.addEventListener('mouseenter', function () {
      peek.style.background = BAREBG; peek.style.color = '#30254C';
      peek.textContent = a.hasAttribute('data-bare') ? '' : a.querySelector('span').textContent;
      setPeekImage(a);
      peek.classList.add('on'); dot.classList.add('big', 'proj'); setClone(a);
    });
    a.addEventListener('mouseleave', function () {
      peek.classList.remove('on'); void peek.offsetWidth; dot.classList.remove('big', 'proj'); clearClone();
    });
  });

  // Le point grossit sur les liens de la barre du haut
  $('[data-hover]').forEach(function (el) {
    el.addEventListener('mouseenter', function () { dot.classList.add('big', 'nav'); setClone(el); });
    el.addEventListener('mouseleave', function () { dot.classList.remove('big', 'nav'); clearClone(); });
  });

  // Apparition au scroll
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $('.reveal').forEach(function (el) { io.observe(el); });
})();
