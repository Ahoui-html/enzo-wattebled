/* Orbe WebGL : même dégradé radial (#2001FF), déformation organique + ressort piloté par la souris */
(function () {
  var LITE = false; // test : pas de WebGL, pas de filtre SVG, pas de grain en blend
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes,uM,uV,uRaw;uniform float uT,uF;',
    'float ramp(float r){',
    ' float q=max(r,.001)/.58;float a=exp(-exp(2.4*log(q)));',
    ' return a*(1.-smoothstep(.8,1.,r));}',
    'void main(){',
    ' vec2 p=(vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y)*2.-1.)*1.45;',
    ' float t=uT*.15;',
    ' p+=.035*vec2(sin(p.y*1.7+t*3.1)+sin(p.y*.9-t*2.1+1.),sin(p.x*1.5-t*2.6+2.)+sin(p.x*.8+t*1.7))*(1.+.7*uF);',
    ' vec2 d=p-uM;float g=exp(-dot(d,d)*1.3);',
    ' p-=(uM-p)*g*.6*uF;',
    ' p-=uV*g*.2;',
        ' p+=.025*g*uF*vec2(sin(p.y*2.2+t*6.),sin(p.x*2.-t*5.));',
    ' float r=length(p);',
    ' vec2 n=p/(r+1e-4);',
    ' float th=atan(p.y,p.x+1e-5);r*=1.+.045*sin(2.*th+t*3.4)+.035*sin(3.*th-t*2.5+1.2)+.018*sin(4.*th+t*4.3)+.03*uF*g*sin(3.*th+t*7.);',
    ' r-=g*.16*uF;',
    ' float a=ramp(max(r,0.));',
    ' a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;',
    ' if(!(a>0.))a=0.;a=min(a,1.);',
    ' gl_FragColor=vec4(vec3(32.,1.,255.)/255.*a,a);}'
  ].join('\n');

  function sh(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  function init(orb, oimg) {
    if (!orb || !oimg) return null;
    if (LITE) { document.documentElement.classList.add('lite'); return null; }
    var c = document.createElement('canvas');
    var gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    var vs = sh(gl, gl.VERTEX_SHADER, VS), fs = sh(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes', 'uM', 'uV', 'uRaw', 'uT', 'uF'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

    // Remplace le dégradé CSS + filtre SVG
    oimg.style.background = 'none'; oimg.style.filter = 'none'; oimg.style.transform = 'none'; oimg.style.willChange = 'auto';
    c.style.cssText = 'position:absolute;left:-22.5%;top:-22.5%;width:145%;height:145%;display:block;pointer-events:none';
    oimg.style.position = 'relative'; oimg.appendChild(c);

    var W = 0, sx = 0, sy = 0, vx = 0, vy = 0, last = performance.now(), ready = false, checked = false;
    return {
      draw: function (px, py, rect, force, now) {
        var w = Math.min(Math.round(rect.width * 1.45 * Math.min(devicePixelRatio || 1, 1.5) * .6), 900);
        if (w !== W && w > 0) { W = w; c.width = W; c.height = W; gl.viewport(0, 0, W, W); }
        var dt = Math.min(.05, (performance.now() - last) / 1000); last = performance.now();
        var tx = (px - (rect.left + rect.width / 2)) / (rect.width / 2), ty = (py - (rect.top + rect.height / 2)) / (rect.height / 2);
        if (!ready) { sx = tx; sy = ty; ready = true; }
        // ressort : la masse suit la souris avec élasticité (effet gélatineux)
        var k = 26, dmp = 4.6;
        vx += ((tx - sx) * k - vx * dmp) * dt; vy += ((ty - sy) * k - vy * dmp) * dt;
        sx += vx * dt; sy += vy * dt;
        gl.uniform2f(U.uRes, W, W); gl.uniform1f(U.uT, now); gl.uniform1f(U.uF, force);
        gl.uniform2f(U.uM, sx, sy); gl.uniform2f(U.uRaw, tx, ty);
        gl.uniform2f(U.uV, Math.max(-.8, Math.min(.8, vx * .22)), Math.max(-.8, Math.min(.8, vy * .22)));
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!checked) {
          checked = true;
          var px4 = new Uint8Array(4); gl.readPixels(2, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px4);
          if (px4[3] > 40) { // canvas opaque/noir sur ce GPU : retour au dégradé CSS
            c.remove(); oimg.style.cssText = ''; this.failed = true;
          }
        }
      }
    };
  }
  // le point du curseur passe en blanc quand il survole le blob bleu
  function tint(dot, orb, x, y) {
    if (!dot || !orb) return;
    if (dot.classList.contains('big')) { dot.style.background = ''; return; }
    var r = orb.getBoundingClientRect(), R = r.width / 2;
    var d = Math.hypot(x - (r.left + R), y - (r.top + r.height / 2)) / R;
    var t = Math.max(0, Math.min(1, (0.62 - d) / 0.2));
    dot.style.background = t > 0 ? 'rgb(' + Math.round(32 + 223 * t) + ',' + Math.round(1 + 254 * t) + ',255)' : '';
  }
  window.OrbGL = { init: init, tint: tint };
})();
