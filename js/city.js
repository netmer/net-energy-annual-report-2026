// ============================================================
// เมือง NET: กล้องที่บินเหนือภาพเมือง + จุดแสง 2,728 จุด (1 จุด = งานพัฒนา 1 งานในปี 2569)
// พิกัดโลก = พิกเซลของภาพเมือง (1536 × 1024) ส่วนภาพย่านวางทับตึกเดียวกันในเมือง กล้องจึงซูมเข้าไปได้เลย
// ============================================================
window.City = (function () {
  const W = 1600, H = 900, NW = 1536, NH = 1024;
  const A = (file, cx, cy, w) => ({ file, cx, cy, w, k: w / NW });
  const ART = {
    city: A('city', 768, 512, 1536), dawn: A('dawn', 768, 512, 1536),
    centre: A('centre', 751, 402, 584), cards: A('cards', 280, 450, 620), water: A('water', 450, 235, 500), studio: A('studio', 450, 250, 520),
    hub: A('tower', 1105, 280, 480), office: A('office', 1255, 450, 480), shops: A('shops', 1180, 690, 560),
    search: A('light', 1900, 830, 820), plan: A('plan', 372, 690, 600), choice: A('choice', 780, 480, 620),
  };
  const DAY = { dawn: 1, plan: 1, choice: 1 };
  const isCity = a => a === 'city' || a === 'dawn';

  let world, canvas, scaleOf = () => 1;
  const el = {};
  const cam = { x: 768, y: 512, w: W };            // w = ความกว้างของโลกที่มองเห็น (ยิ่งน้อยยิ่งซูม)
  let cur = { art: 'city', dim: 1 }, flight = null, weights = { city: 1 };
  let still = false;

  // ---------- กล้อง
  // spec = { art, x, y, w, dim }  x,y = จุดบนเวทีที่กึ่งกลางภาพไปวาง  w = ความกว้างของภาพบนเวที
  function camFor(s) { const a = ART[s.art || 'city'], z = s.w / a.w; return { x: a.cx - (s.x - W / 2) / z, y: a.cy - (s.y - H / 2) / z, w: W / z }; }
  const toStage = (wx, wy, c) => { const z = W / c.w; return [(wx - c.x) * z + W / 2, (wy - c.y) * z + H / 2]; };
  const artPoint = (art, px, py) => { const a = ART[art]; return [a.cx + (px - NW / 2) * a.k, a.cy + (py - NH / 2) * a.k]; };
  function pointOnStage(spec, px, py) { const [x, y] = artPoint(spec.art || 'city', px, py); return toStage(x, y, camFor(spec)); }

  // เส้นทางบินแบบถอยออกแล้วซูมเข้า (van Wijk & Nuij)
  function zoomPath(a, b) {
    const rho = 1.25, r2 = rho * rho, r4 = r2 * r2, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, w0 = a.w, w1 = b.w;
    if (d2 < 1) { const S = Math.abs(Math.log(w1 / w0)) / rho; return { S, at: t => ({ x: a.x + dx * t, y: a.y + dy * t, w: w0 * Math.exp(Math.log(w1 / w0) * t) }) }; }
    const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r4 * d2) / (2 * w0 * r2 * d1), b1 = (w1 * w1 - w0 * w0 - r4 * d2) / (2 * w1 * r2 * d1);
    const R0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), R1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (R1 - R0) / rho;
    return { S, at: t => { const s = t * S, c = Math.cosh(R0), u = w0 / (r2 * d1) * (c * Math.tanh(rho * s + R0) - Math.sinh(R0)); return { x: a.x + u * dx, y: a.y + u * dy, w: w0 * c / Math.cosh(rho * s + R0) }; } };
  }
  const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function weightsAt(f, t) {
    const a = f.from, b = f.to, o = {}, dim = a.dim + (b.dim - a.dim) * ss(0, 1, t), add = (k, v) => { o[k] = Math.max(o[k] || 0, v); };
    if (a.art === b.art) { add(a.art, dim); return o; }
    if (isCity(a.art) && isCity(b.art)) { add(a.art, dim); add(b.art, dim); return o; }   // ค่ำกับเช้าอยู่คนละชั้น ชั้นเช้าถูกเปิดด้วยแสงกวาด (css #day)
    const tone = DAY[a.art] || DAY[b.art] ? 'dawn' : 'city';
    if (isCity(a.art)) { add(a.art, dim * (1 - ss(.62, .97, t))); add(b.art, dim * ss(.42, .86, t)); return o; }
    if (isCity(b.art)) { add(a.art, dim * (1 - ss(.14, .58, t))); add(b.art, dim * ss(.03, .4, t)); return o; }
    add(a.art, dim * (1 - ss(.12, .45, t))); add(tone, dim * ss(.04, .34, t) * (1 - ss(.66, .96, t))); add(b.art, dim * ss(.55, .88, t)); return o;
  }
  function place() {
    const z = W / cam.w;
    for (const k in ART) {
      const e = el[k], v = weights[k] || 0, a = ART[k];
      if (v < .004) { if (e._on) { e.style.visibility = 'hidden'; e._on = false; } continue; }
      if (!e._on) { e.style.visibility = 'visible'; e._on = true; }
      const s = a.k * z, x = (a.cx - cam.x) * z + W / 2 - NW / 2 * s, y = (a.cy - cam.y) * z + H / 2 - NH / 2 * s;
      e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})`; e.style.opacity = v.toFixed(3);
    }
  }
  function fly(spec, instant) {
    const b = camFor(spec), to = { art: spec.art || 'city', dim: spec.dim == null ? 1 : spec.dim };
    if (instant) { Object.assign(cam, b); cur = to; flight = null; weights = { [to.art]: to.dim }; place(); return 0; }
    const p = zoomPath({ x: cam.x, y: cam.y, w: cam.w }, b), same = to.art === cur.art, sunrise = isCity(to.art) && isCity(cur.art) && !same;
    const dur = sunrise ? 2600 : Math.min(2100, Math.max(same ? 900 : 1500, 900 + Math.abs(p.S) * 420));
    flight = { p, from: cur, to, t0: performance.now(), dur, start: { ...weights } }; cur = to; return dur;
  }

  // ---------- จุดแสง
  const N = 2728, px = new Float32Array(N), py = new Float32Array(N), ps = new Float32Array(N), pc = new Float32Array(N * 4);
  const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N), sc = new Float32Array(N * 4), buf = new Float32Array(N * 7);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const h1 = new Float32Array(N), h2 = new Float32Array(N), h3 = new Float32Array(N); for (let i = 0; i < N; i++) { h1[i] = rnd(); h2[i] = rnd(); h3[i] = rnd() + rnd() - 1; }
  let form = null, change = null, lamp = 1, lampTo = 1;
  const AMBER = [1, .80, .50];

  // เส้นทางที่จุดแสงเดิน (พิกัดพิกเซลของภาพนั้น)
  const V = 816 / 1536, q = (...p) => p.map(([x, y]) => [x / V, y / V]);
  const WALK = {
    city: { n: 1500, jit: 8, size: 2.3, v: 26, paths: [
      [[780, 905], [780, 770], [780, 652]], [[780, 652], [690, 640], [612, 602], [592, 560], [622, 522], [700, 497], [752, 470], [768, 438]],
      [[780, 652], [870, 640], [948, 602], [968, 560], [938, 522], [862, 497], [800, 470], [776, 438]],
      [[682, 214], [650, 262], [598, 302], [530, 332], [492, 392], [502, 442], [546, 505], [600, 546]], [[418, 556], [522, 526], [592, 552]],
      [[868, 226], [884, 256], [932, 312], [1010, 366], [1050, 402], [1054, 452], [1018, 506], [962, 546]], [[1268, 296], [1200, 326], [1120, 352], [1056, 392]], [[1150, 562], [1080, 546], [1000, 542]]] },
    cards: { n: 190, jit: 4, size: 3.2, v: 34, paths: [q([350, 328], [300, 324], [250, 306], [215, 280], [178, 262]), q([350, 350], [295, 362], [240, 388], [190, 396]), q([470, 330], [540, 312], [590, 285], [650, 262]), q([470, 350], [530, 362], [580, 388], [628, 397])] },
    water: { n: 70, jit: 8, size: 3, v: 20, paths: [q([225, 300], [268, 332], [300, 376], [385, 405], [478, 385], [545, 330], [562, 270])] },
    studio: { n: 190, jit: 3, size: 3.4, v: 44, paths: [q([240, 366], [330, 364], [376, 350], [390, 318]), q([434, 312], [442, 346], [482, 362], [560, 369], [640, 365])] },
    hub: { n: 170, jit: 2.5, size: 3.2, v: 46, paths: [q([360, 312], [350, 326], [300, 335], [240, 350]), q([390, 312], [383, 330], [355, 345]), q([428, 312], [436, 330], [462, 345]), q([460, 312], [474, 328], [530, 340], [572, 352])] },
    shops: { n: 110, jit: 6, size: 3, v: 22, paths: [q([404, 250], [455, 262], [468, 286], [450, 312], [404, 322], [358, 312], [340, 286], [353, 262], [404, 250]), q([404, 450], [404, 390], [404, 322])] },
    search: { n: 260, jit: 5, size: 3.4, v: 36, paths: [q([245, 231], [330, 230], [385, 230], [428, 240], [446, 270], [455, 302]), q([430, 414], [500, 408], [562, 380], [594, 346], [588, 312], [604, 288])] },
    centre: { n: 60, jit: 7, size: 3, v: 18, paths: [q([100, 455], [190, 425], [270, 400], [322, 394])] },
  };
  for (const k in WALK) { const w = WALK[k]; w.len = w.paths.map(p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; }); w.cum = []; let s = 0; for (const L of w.len) { s += L[L.length - 1]; w.cum.push(s); } w.total = s; }
  const out = [0, 0, 0, 0, 0, 0, 0];   // x y size r g b a
  const GLINT = 420;
  function walk(i, T) {
    const art = cur.art, w = WALK[art];
    if (w && i < w.n && w.total) {
      let u = h1[i] * w.total, j = 0; while (u > w.cum[j]) j++; const L = w.len[j], P = w.paths[j], len = L[L.length - 1];
      let d = (h2[i] * len + T * w.v * (.7 + h1[i] * .6)) % len, m = 1; while (L[m] < d) m++;
      const f = (d - L[m - 1]) / (L[m] - L[m - 1]), a = P[m - 1], b = P[m], nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1, o = h3[i] * w.jit;
      const [wx, wy] = artPoint(art, a[0] + (b[0] - a[0]) * f + nx / nl * o, a[1] + (b[1] - a[1]) * f + ny / nl * o * .6), z = W / cam.w;
      out[0] = (wx - cam.x) * z + W / 2; out[1] = (wy - cam.y) * z + H / 2; out[2] = Math.max(1.6, w.size * ART[art].k * z * (.7 + h2[i] * .6));
      const e = Math.min(1, d / (len * .08), (len - d) / (len * .08)), tw = .72 + .28 * Math.sin(T * (2 + h1[i] * 3) + i);
      out[3] = 1; out[4] = .78 + h2[i] * .12; out[5] = .45 + h1[i] * .25; out[6] = .85 * e * tw * (weights[art] || 0); return;
    }
    if (i >= N - GLINT) { out[0] = h1[i] * W; out[1] = h2[i] * H; out[2] = 1.4 + h3[i] * .5; const s = Math.sin(T * (.5 + h1[i]) + i * 1.7); out[3] = .72; out[4] = .9; out[5] = 1; out[6] = Math.max(0, s - .55) * .42; return; }
    out[0] = px[i] || h1[i] * W; out[1] = py[i] || h2[i] * H; out[2] = 1.4; out[3] = 1; out[4] = .8; out[5] = .5; out[6] = 0;
  }
  // form = { n, at(i, out) } ตำแหน่งบนเวที
  function setForm(f, instant, dur = 1700) {
    if (f === form) return; form = f;
    if (instant) { change = null; return; }
    sx.set(px); sy.set(py); sz.set(ps); sc.set(pc); change = { t0: performance.now(), dur };
  }
  let gl, prog, vbo, loc, ctx2;
  function initGL() {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) { ctx2 = canvas.getContext('2d'); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform mediump float s;uniform mediump float g;varying mediump vec4 v;varying mediump float k;void main(){gl_Position=vec4(p.x/800.-1.,1.-p.y/450.,0.,1.);k=p.z*s;gl_PointSize=max(k*mix(1.,3.4,g),1.5);v=c;}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying mediump vec4 v;varying mediump float k;uniform mediump float g;void main(){float d=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.78,1.,d);float r=d*3.4;float soft=(1.-smoothstep(.7,1.15,r))+.34*pow(max(0.,1.-d),2.2);float a=mix(core,min(1.,soft),g)*v.a;gl_FragColor=vec4(v.rgb*a,a*mix(1.,.55,g));}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; gl = null; ctx2 = canvas.getContext('2d'); return; }
    gl.useProgram(prog); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'), c = gl.getAttribLocation(prog, 'c'); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 28, 12);
    loc = { s: gl.getUniformLocation(prog, 's'), g: gl.getUniformLocation(prog, 'g') }; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function resize() { const s = scaleOf() * Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  let glow = 1, n = 0;
  function lights(now) {
    const T = still ? 12 : now / 1000, ch = change; let done = true;
    lamp += (lampTo - lamp) * (still ? 1 : .05); glow += ((form ? form.glow || 0 : 1) - glow) * (still ? 1 : .07); n = 0;
    for (let i = 0; i < N; i++) {
      let quiet = false;
      if (form && i < form.n) form.at(i, out, T); else if (form) { out[0] = px[i]; out[1] = py[i]; out[2] = ps[i]; out[3] = pc[i * 4]; out[4] = pc[i * 4 + 1]; out[5] = pc[i * 4 + 2]; out[6] = 0; quiet = true; } else walk(i, T);
      let e = 1;
      if (ch) {
        const t = (now - ch.t0 - h1[i] * 700) / ch.dur; if (t < 1) done = false;
        e = t <= 0 ? 0 : t >= 1 ? 1 : ease(t);
        if (e < 1) {
          const a0 = sc[i * 4 + 3], from0 = a0 < .02;    // จุดที่มองไม่เห็นให้ค่อยสว่างจากบริเวณปลายทาง
          const x0 = from0 ? out[0] + (h2[i] - .5) * 260 : sx[i], y0 = from0 ? out[1] + 180 + h3[i] * 120 : sy[i], bend = Math.sin(Math.PI * e) * h3[i] * 90;
          out[0] = x0 + (out[0] - x0) * e + bend * .6; out[1] = y0 + (out[1] - y0) * e - Math.abs(bend);
          out[2] = (from0 ? 1 : sz[i]) + (out[2] - (from0 ? 1 : sz[i])) * e;
          for (let k = 0; k < 4; k++) out[3 + k] = (k < 3 && from0 ? AMBER[k] : sc[i * 4 + k]) + (out[3 + k] - (k < 3 && from0 ? AMBER[k] : sc[i * 4 + k])) * e;
        }
      }
      px[i] = out[0]; py[i] = out[1]; ps[i] = out[2]; pc[i * 4] = out[3]; pc[i * 4 + 1] = out[4]; pc[i * 4 + 2] = out[5]; pc[i * 4 + 3] = out[6];
      const a = out[6] * lamp; if (a < .01 || quiet && a < .02) continue;
      const b = n++ * 7; buf[b] = out[0]; buf[b + 1] = out[1]; buf[b + 2] = out[2]; buf[b + 3] = out[3]; buf[b + 4] = out[4]; buf[b + 5] = out[5]; buf[b + 6] = a;
    }
    if (ch && done) change = null;
    const s = canvas.width / W;
    if (gl) { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(loc.s, s); gl.uniform1f(loc.g, glow); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, n * 7)); gl.drawArrays(gl.POINTS, 0, n); }
    else if (ctx2) { ctx2.setTransform(s, 0, 0, s, 0, 0); ctx2.clearRect(0, 0, W, H); for (let i = 0; i < n; i++) { const b = i * 7, r = buf[b + 2] / 2; ctx2.fillStyle = `rgba(${buf[b + 3] * 255 | 0},${buf[b + 4] * 255 | 0},${buf[b + 5] * 255 | 0},${buf[b + 6].toFixed(2)})`; ctx2.fillRect(buf[b] - r, buf[b + 1] - r, r * 2, r * 2); } }
  }

  function frame(now) {
    if (flight) { const t = Math.min(1, (now - flight.t0) / flight.dur), e = ease(t); Object.assign(cam, flight.p.at(e)); weights = weightsAt(flight, t); place(); if (t >= 1) { weights = { [flight.to.art]: flight.to.dim }; flight = null; place(); } }
    lights(now); if (!still) requestAnimationFrame(frame);
  }
  function init(o) {
    world = o.world; canvas = o.canvas; scaleOf = o.scale; still = !!o.still;
    for (const k in ART) { const im = new Image(); im.src = `assets/city/${ART[k].file}.webp`; im.alt = ''; im.decoding = 'async'; im.className = 'art'; im.style.visibility = 'hidden'; (DAY[k] ? o.day : world).appendChild(im); el[k] = im; }
    initGL(); resize(); place(); if (!still) requestAnimationFrame(frame);
  }
  const paint = () => { resize(); place(); lights(performance.now()); lights(performance.now()); };
  return { init, fly, setForm, resize, paint, pointOnStage, lamp: v => { lampTo = v; if (still) lamp = v; }, N, get still() { return still; }, first: () => el.city.decode ? el.city.decode().catch(() => 0) : Promise.resolve(), ready: () => Promise.all(Object.values(el).map(i => i.decode ? i.decode().catch(() => 0) : 0)) };
})();
