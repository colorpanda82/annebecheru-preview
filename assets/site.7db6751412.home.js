window.SHAPES={"top":[{"p":[0.0,0.0,1.5,1.8,1.9,4.2,2.3,6.6,2.9,9.0,3.6,11.3,4.3,13.6,5.0,16.0,6.8,17.6,8.5,19.3,10.3,21.0,12.1,22.6,13.9,24.2,15.8,25.8,17.7,27.3,19.7,28.7,21.7,30.1,23.7,31.4,25.8,32.7,27.8,34.1,29.8,35.5,31.7,36.9,33.6,38.5,35.3,40.2,37.0,42.0,38.6,43.8,39.9,45.9,40.7,48.2,40.8,50.5,40.1,52.9,39.0,55.0,37.2,56.7,35.2,58.1,33.1,59.3,31.0,60.5,28.8,61.6,26.6,62.6,24.4,63.6,22.1,64.4,19.8,65.2,17.5,66.0,15.2,66.9,13.0,67.9,10.8,69.0,8.8,70.3,7.1,72.1,5.9,74.2,4.9,76.4,4.4,78.8,4.1,81.2,3.9,83.6,3.8,86.0,3.7,88.5,3.6,90.9,3.6,93.3,3.8,95.8,4.3,98.1,5.1,100.4,5.6,102.8,5.4,105.2,4.5,107.5,2.4,108.6,0.0,109.0],"m":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"o":[0.0,0.0,0.0]}]};
/* The homepage in depth: layers that follow the pointer, and one engraved piece that turns.
   SHAPES comes from engrave.py (home-shapes.js), so the turning piece and the still drawings are the same objects. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* layers: each moves by its own amount, the far ones less */
  if (mouse && !still && $('.hero')) {
    const hero = $('.hero'), L = [[$('.hero>.bigm'), 34], [$('.hero>.nm:not(.t)'), 12], [$('.hero .her img'), -14]].filter(([e]) => e);
    hero.addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; L.forEach(([el, k]) => { el.style.transform = `translate(${(x * k).toFixed(1)}px,${(y * k * .5).toFixed(1)}px)`; }); }, { passive: true });
    hero.addEventListener('pointerleave', () => L.forEach(([el]) => { el.style.transform = ''; }));
    $$('main>section').forEach((s) => { const z = $$('[data-z]', s); if (!z.length) return;
      s.addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; z.forEach((el) => { el.style.transform = `translate(${(x * el.dataset.z).toFixed(1)}px,${(y * el.dataset.z).toFixed(1)}px)`; }); }, { passive: true });
      s.addEventListener('pointerleave', () => z.forEach((el) => { el.style.transform = ''; })); });
  }

  /* the column: each principle that reaches the middle of the screen sets its block; on a phone it builds itself once */
  const blocks = $$('.col i'), says = $$('.plist li');
  if (blocks.length && !still) {
    blocks.forEach((b, i) => b.style.setProperty('--i', i));
    const wide = matchMedia('(min-width:621px)');
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !wide.matches) blocks.forEach((b) => b.classList.add('on')); }, { threshold: .35 }).observe($('.col'));
    let due = 0;
    const set = () => { due = 0; if (!wide.matches) return; const line = innerHeight * .74; let n = 0; says.forEach((l, i) => { if (l.getBoundingClientRect().top < line) n = i + 1; }); blocks.forEach((b, i) => b.classList.toggle('on', i < n)); };
    addEventListener('scroll', () => { if (!due) due = requestAnimationFrame(set); }, { passive: true }); wide.addEventListener('change', set); set();
    addEventListener('beforeprint', () => blocks.forEach((b) => b.classList.add('on')));
  }

  /* the spinning top in front of the photo. It is cut from the bottom up, as on a lathe, then turns slowly */
  const board = $('.board'), cv = $('canvas.turn'), gl = cv && cv.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return;
  const VS = `#version 300 es
  in vec3 p,n;in vec2 q;uniform float a,t,sc,asp,lift;uniform vec2 c;uniform vec3 tl;out vec3 N,O;out vec2 Q;
  vec3 R(vec3 v){v=vec3(v.x*cos(a)+v.z*sin(a),v.y,-v.x*sin(a)+v.z*cos(a));v=vec3(v.x*cos(tl.x)-v.y*sin(tl.x),v.x*sin(tl.x)+v.y*cos(tl.x),v.z);return vec3(v.x,v.y*cos(t)-v.z*sin(t),v.y*sin(t)+v.z*cos(t));}
  void main(){O=p;Q=q;N=R(n);vec3 v=R(p-vec3(c.x,c.y,0.))*sc;float w=1.-v.z*.16;gl_Position=vec4(v.x/asp,v.y+lift,-v.z*.3,w);}`;
  const FS = `#version 300 es
  precision highp float;in vec3 N,O;in vec2 Q;uniform float cut;uniform vec2 y;out vec4 o;
  void main(){float h=(O.y-y.x)/(y.y-y.x);if(h>cut)discard;
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),L=normalize(vec3(-.55,.62,.56)),H=normalize(L+vec3(0,0,1));
  float lam=dot(n,L),sp=pow(max(dot(n,H),0.),26.),tone=clamp(pow(.5+.5*lam,1.35)*.92+sp*.5,0.,1.);if(!gl_FrontFacing)tone*=.35;
  float rim=clamp(1.-abs(n.z)*2.4,0.,1.);tone=clamp(tone+rim*.16,0.,1.);
  float f=max(fwidth(Q.x),1e-4),d=abs(fract(Q.x)-.5),w=.5*clamp(.05+.9*pow(tone,1.2),0.,.94),k=1.-smoothstep(w-f*.6,w+f*.6,d);
  k=mix(k,2.*w,smoothstep(.42,.9,f));
  float g=max(fwidth(Q.y),1e-4),e=abs(fract(Q.y+Q.x*.09)-.5),ww=.17*smoothstep(.42,.12,tone);float z=(1.-smoothstep(ww-g*.6,ww+g*.6,e))*step(.004,ww)*(1.-smoothstep(.3,.6,g));
  k=max(k,z*.62);
  float edge=smoothstep(cut-.012,cut-.002,h)*step(cut,.999);
  vec3 body=vec3(.047,.086,.176),ln=mix(vec3(.62,.76,.94),vec3(.93,.97,1.),tone);o=vec4(mix(mix(body,ln,k),vec3(.79,.84,.16),edge),1.);}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return gl.getShaderParameter(x, gl.COMPILE_STATUS) ? x : null; };
  const P = gl.createProgram(), v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return;
  gl.attachShader(P, v); gl.attachShader(P, f); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return;
  gl.useProgram(P); const U = (n) => gl.getUniformLocation(P, n), u = Object.fromEntries(['a', 't', 'sc', 'asp', 'c', 'tl', 'cut', 'y', 'lift'].map((n) => [n, U(n)]));
  const mesh = (parts) => {
    const V = [], I = []; let lo = 1e9, hi = -1e9, xl = 1e9, xh = -1e9;
    parts.forEach((pt) => {
      const n = pt.p.length / 2, M = 144, b = V.length / 8, m = pt.m, o = pt.o, at = (i, j) => {
        i = Math.max(0, Math.min(n - 1, i)); const th = j / M * 2 * Math.PI; const r = pt.p[2 * i], y = pt.p[2 * i + 1];
        const x = r * Math.cos(th), z = r * Math.sin(th); return [m[0] * x + m[3] * y + m[6] * z + o[0], m[1] * x + m[4] * y + m[7] * z + o[1], m[2] * x + m[5] * y + m[8] * z + o[2]]; };
      for (let i = 0; i < n; i++) for (let j = 0; j <= M; j++) {
        const p = at(i, j), A = at(i + 1, j), B = at(i - 1, j), C = at(i, j + 1), D = at(i, j - 1), e = A.map((q, k) => q - B[k]), g = C.map((q, k) => q - D[k]);
        const N = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]].map((q) => q), l = Math.hypot(...N) || 1;
        V.push(...p, ...N.map((q) => q / l), i, j / M * 40); lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); xl = Math.min(xl, p[0]); xh = Math.max(xh, p[0]);
        if (i < n - 1 && j < M) { const q = b + i * (M + 1) + j; I.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
      }
    });
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 12], ['q', 2, 24]].forEach(([k, s, o]) => { const l = gl.getAttribLocation(P, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 32, o); });
    return { vao, n: I.length, lo, hi, cx: (xl + xh) / 2, h: hi - lo, w: xh - xl };
  };
  const m = mesh(window.SHAPES.top);
  let cut = +still, ang = .6, spin = .35, on = false, raf = 0, last = 0, px = 0, py = 0, tx = 0, ty = 0;
  const size = () => { const b = cv.getBoundingClientRect(), d = Math.min(1.75, devicePixelRatio || 1); cv.width = b.width * d; cv.height = b.height * d; gl.viewport(0, 0, cv.width, cv.height); };
  const draw = (now) => {
    const asp = cv.width / cv.height, lean = .2 + Math.sin(now / 900) * .05;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(m.vao);
    const sc = Math.min(1.62 / m.h, 1.5 * asp / m.w); gl.uniform1f(u.a, ang + px * .8); gl.uniform1f(u.t, .26 + py * .12); gl.uniform1f(u.sc, sc); gl.uniform1f(u.asp, asp);
    gl.uniform2f(u.c, m.cx, (m.lo + m.hi) / 2); gl.uniform3f(u.tl, lean, 0, 0); gl.uniform1f(u.cut, cut); gl.uniform2f(u.y, m.lo, m.hi); gl.uniform1f(u.lift, sc * m.h / 2 - .86 < 0 ? sc * m.h / 2 - .84 : 0);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
  };
  /* while the page moves, the piece holds still: both at once is what made scrolling stutter */
  let moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const loop = (now) => {
    raf = 0; if (now - moved < 90) { last = now; raf = requestAnimationFrame(loop); return; }
    const d = Math.min(.05, (now - last) / 1000 || .016); last = now;
    cut = Math.min(1, cut + d * .85);
    px += (tx - px) * .06; py += (ty - py) * .06; ang += d * (spin + (1 - cut) * 2.2);
    draw(now); if (on && !still) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (still) draw(0); else if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  board.classList.add('gl'); size(); new ResizeObserver(() => { size(); draw(still ? 0 : performance.now()); }).observe(cv);
  gl.canvas.addEventListener('webglcontextlost', () => { on = false; board.classList.remove('gl'); });
  if (mouse) board.closest('section').addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }, { threshold: .25 }).observe(cv);
})();
