// ============================================================
// เมือง NET: กล้องที่บินเหนือภาพเมือง เส้นแสงนีออนตามถนน และจุดแสง 2,728 จุดในหน้ายอดทั้งปี
// พิกัดโลก = พิกเซลของภาพเมือง (1536 × 1024) ส่วนภาพย่านวางทับตึกเดียวกันในเมือง กล้องจึงซูมเข้าไปได้เลย
// ============================================================
window.City = (function () {
  const W = 1600, H = 900, NW = 1536, NH = 1024;
  const A = (file, cx, cy, w) => ({ file, cx, cy, w, k: w / NW });
  const ART = {
    city: A('city', 768, 512, 1536), dawn: A('dawn', 768, 512, 1536),
    centre: A('centre', 751, 402, 584), cards: A('cards', 280, 450, 620), water: A('water', 450, 235, 500), studio: A('studio', 450, 250, 520),
    hub: A('tower', 1105, 280, 480), office: A('office', 1255, 450, 480), shops: A('shops', 1180, 690, 560),
    search: A('light', 1900, 830, 820), fleet: A('fleet', 751, 402, 620), scan: A('scan', 751, 402, 620), plan: A('plan', 372, 690, 600), choice: A('choice', 780, 480, 620), split: A('split', 1255, 450, 560),
  };
  const DAY = { dawn: 1, plan: 1, choice: 1, split: 1 };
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
    if (ART[a.art].cx === ART[b.art].cx && ART[a.art].w === ART[b.art].w) { add(a.art, dim * (1 - ss(.25, .9, t))); add(b.art, dim * ss(.05, .5, t)); return o; }   // ฉากเดียวกันที่ส่องไฟคนละจุด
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

  // ---------- เส้นแสงนีออนที่วิ่งตามถนนและสายไฟ (พิกัดพิกเซลของภาพนั้น)
  const V = 816 / 1536, q = (...p) => p.map(([x, y]) => [x / V, y / V]);
  const ROAD = {
    city: { gap: 420, tail: 150, v: 120, w: 3.4, paths: [
      [[780, 905], [780, 770], [780, 652]], [[780, 652], [690, 640], [612, 602], [592, 560], [622, 522], [700, 497], [752, 480]],
      [[780, 652], [870, 640], [948, 602], [968, 560], [938, 522], [862, 497], [800, 480]],
      [[670, 232], [640, 268], [560, 320], [510, 352], [486, 400], [500, 442], [546, 505], [600, 546]], [[418, 556], [522, 536], [592, 552]],
      [[868, 222], [884, 256], [932, 312], [1010, 366], [1050, 402], [1054, 452], [1018, 506], [962, 546]], [[1268, 330], [1180, 346], [1110, 362], [1056, 396]], [[1150, 562], [1080, 546], [1000, 542]]] },
    cards: { gap: 360, tail: 130, v: 150, w: 5, paths: [q([350, 328], [300, 324], [250, 306], [215, 280], [178, 262]), q([350, 350], [295, 362], [240, 388], [190, 396]), q([470, 330], [540, 312], [590, 285], [650, 262]), q([470, 350], [530, 362], [580, 388], [628, 397])] },
    water: { gap: 600, tail: 150, v: 110, w: 4.6, paths: [q([225, 300], [268, 332], [300, 376], [385, 405], [478, 385], [545, 330], [562, 270])] },
    studio: { gap: 260, tail: 150, v: 170, w: 6, green: 1, paths: [[[420, 690], [640, 694], [720, 672], [736, 610]], [[818, 596], [842, 650], [920, 682], [1060, 696], [1210, 690]]] },
    hub: { gap: 170, tail: 90, v: 130, w: 5, paths: [q([360, 312], [350, 326], [300, 335], [240, 350]), q([390, 312], [383, 330], [355, 345]), q([428, 312], [436, 330], [462, 345]), q([460, 312], [474, 328], [530, 340], [572, 352])] },
    shops: { gap: 420, tail: 130, v: 110, w: 4.4, paths: [q([404, 250], [455, 262], [468, 286], [450, 312], [404, 322], [358, 312], [340, 286], [353, 262], [404, 250]), q([404, 450], [404, 390], [404, 322])] },
    search: { gap: 300, tail: 170, v: 190, w: 6, paths: [q([430, 414], [500, 408], [562, 380], [594, 346], [588, 312], [604, 288])] },
    fleet: { gap: 420, tail: 130, v: 150, w: 4.4, paths: [[[822, 378], [852, 440], [858, 492]], [[858, 492], [800, 514], [690, 519], [642, 532], [628, 556]], [[858, 492], [930, 514], [1080, 519], [1134, 532], [1150, 556]], [[858, 492], [874, 560], [874, 626]], [[874, 626], [800, 646], [668, 652], [618, 668], [604, 700]], [[874, 626], [950, 646], [1110, 652], [1170, 666], [1186, 700]], [[803, 378], [780, 400], [680, 403], [638, 414], [628, 436]], [[842, 378], [880, 402], [1030, 403], [1080, 414], [1092, 434]]] },
    centre: { gap: 520, tail: 130, v: 100, w: 4.4, paths: [q([100, 455], [190, 425], [270, 400], [322, 394])] },
  };
  // ทำเส้นหักให้โค้ง แล้วเก็บจุดห่างเท่า ๆ กัน
  function smooth(p, step = 7) {
    const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); o.push([f(0), f(1)]); } } o.push(p[p.length - 1]);
    const L = [0]; for (let i = 1; i < o.length; i++) L.push(L[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); return { p: o, L, len: L[L.length - 1] };
  }
  for (const k in ROAD) ROAD[k].lines = ROAD[k].paths.map(p => smooth(p));
  const NEON = ['133,236,240', '120,190,255', '178,150,255'], GREEN = '96,255,178';
  let neon, nx, plat, gx, flow = null, flowAt = 0, flowA = 0, hush = 0, hushTo = 0;
  function at(l, d) { if (d <= 0) return l.p[0]; if (d >= l.len) return l.p[l.p.length - 1]; let a = 0, b = l.L.length - 1; while (b - a > 1) { const m = a + b >> 1; l.L[m] <= d ? a = m : b = m; } const f = (d - l.L[a]) / (l.L[b] - l.L[a] || 1); return [l.p[a][0] + (l.p[b][0] - l.p[a][0]) * f, l.p[a][1] + (l.p[b][1] - l.p[a][1]) * f]; }
  // หัวสว่าง หางค่อย ๆ จาง (ไล่สีตามแนวจากหัวไปหาง)
  function comet(l, d, tail, w, rgb, alpha, map) {
    const d1 = Math.min(d, l.len), d0 = Math.max(0, d - tail); if (d1 - d0 < 2) return; const n = Math.max(2, Math.ceil((d1 - d0) / 10)), p = []; for (let i = 0; i <= n; i++) p.push(map(at(l, d1 - (d1 - d0) * i / n)));
    const a = p[0], b = p[n], k = 1 - (d - d1) / tail, g = (m, c0) => { const q = nx.createLinearGradient(a[0], a[1], b[0] + .01, b[1]); q.addColorStop(0, `rgba(${c0},${(m * k).toFixed(3)})`); q.addColorStop(.22, `rgba(${rgb},${(m * k * .72).toFixed(3)})`); q.addColorStop(1, `rgba(${rgb},0)`); return q; };
    nx.beginPath(); nx.moveTo(a[0], a[1]); for (let i = 1; i <= n; i++) nx.lineTo(p[i][0], p[i][1]); nx.lineJoin = 'round';
    for (const [m, s] of [[5.4, .10], [2.8, .20]]) { nx.lineWidth = w * m; nx.strokeStyle = g(alpha * s, rgb); nx.stroke(); } nx.lineWidth = Math.max(1.3, w * .8); nx.strokeStyle = g(alpha, '242,255,255'); nx.stroke();
  }
  function trails(T) {
    const s = neon.width / W; nx.setTransform(s, 0, 0, s, 0, 0); nx.clearRect(0, 0, W, H); nx.globalCompositeOperation = 'lighter'; nx.lineCap = 'round'; const z = W / cam.w;
    for (const art in ROAD) {
      const wt = (weights[art] || 0) * lamp * (1 - hush); if (wt < .03) continue; const R = ROAD[art], A = ART[art], k = A.k * z, map = p => [((A.cx + (p[0] - NW / 2) * A.k) - cam.x) * z + W / 2, ((A.cy + (p[1] - NH / 2) * A.k) - cam.y) * z + H / 2];
      R.lines.forEach((l, j) => { const n = Math.max(1, Math.round(l.len / R.gap)), span = l.len + R.tail; for (let i = 0; i < n; i++) { const d = (T * R.v * (.85 + (j * 37 % 10) / 30) + (i + (j * .37) % 1) * span / n) % span; comet(l, d, R.tail, Math.max(1.4, R.w * k), R.green ? GREEN : NEON[(i + j) % 3 === 2 ? 2 : j % 2], wt * .95, map); } });
    }
    flowA += ((flow ? 1 : 0) - flowA) * (still ? 1 : .06);
    if (flow && flowA > .02 && (still || T * 1000 > flowAt)) flow.lines.forEach((l, j) => { const span = l.len + flow.tail; for (let i = 0; i < (flow.n || 1); i++) comet(l, (T * flow.v + (i + j * .41) * span / (flow.n || 1)) % span, flow.tail, flow.w, flow.rgb || NEON[0], flowA * (flow.a || 1), p => p); });
  }
  // วงแหวนแสงใต้เกาะ ให้เมืองเหมือนลอยอยู่บนแท่นฉายภาพ ส่วนหน้ากราฟเป็นลายวงจรจาง ๆ
  const PCB = [[[1600, 210], [1480, 210], [1420, 150], [1290, 150]], [[1600, 250], [1500, 250], [1380, 130], [1210, 130]], [[1600, 320], [1556, 320], [1540, 304], [1540, 236]], [[1600, 640], [1560, 640], [1544, 656], [1544, 790]], [[0, 700], [34, 700], [56, 722], [56, 830], [96, 870], [420, 870]], [[0, 760], [22, 760], [38, 776], [38, 842], [84, 888], [760, 888]], [[1600, 720], [1572, 720], [1564, 728], [1564, 852], [1528, 888], [1010, 888]]].map(p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, len: L[L.length - 1] }; });
  function platform(T) {
    const s = plat.width / W; gx.setTransform(s, 0, 0, s, 0, 0); gx.clearRect(0, 0, W, H); const z = W / cam.w; let shown = 0;
    for (const k in ART) {
      const v = weights[k] || 0; shown += v; if (v < .03 || k === 'plan' || k === 'scan' || k === 'split') continue; const A = ART[k], x = (A.cx - cam.x) * z + W / 2, y = (A.cy + A.w * .022 - cam.y) * z + H / 2, w = A.w * z, rgb = DAY[k] ? '255,255,255' : '133,206,209', c = DAY[k] ? 1.5 : 1;
      [[.515, .50, 1.6, [w * .16, w * .03], 9], [.553, .34, 1, [w * .012, w * .016], -5], [.60, .26, 1.4, [w * .42, w * .10], -7], [.66, .12, 1, [], 0]].forEach(([r, a, lw, dash, sp]) => { gx.beginPath(); gx.ellipse(x, y, w * r, w * r * .60, 0, 0, Math.PI * 2); gx.setLineDash(dash); gx.lineDashOffset = T * sp; gx.lineWidth = lw; gx.strokeStyle = `rgba(${rgb},${(a * v * c).toFixed(3)})`; gx.stroke(); });
    }
    const chip = Math.max(0, 1 - shown * 1.4) * lamp; gx.setLineDash([]);
    if (chip > .02) PCB.forEach((l, j) => { gx.beginPath(); l.p.forEach((p, i) => i ? gx.lineTo(...p) : gx.moveTo(...p)); gx.lineWidth = 1.2; gx.strokeStyle = `rgba(133,206,209,${(.22 * chip).toFixed(3)})`; gx.stroke(); const e = l.p[l.p.length - 1]; gx.beginPath(); gx.arc(e[0], e[1], 4, 0, 7); gx.stroke(); const d = (T * 110 + j * 260) % (l.len + 900); if (d < l.len + 120) comet2(l, d, chip); });
  }
  function comet2(l, d, a) { for (let i = 0; i < 8; i++) { const p = at(l, d - i * 14), r = at(l, d - i * 14 - 14); if (d - i * 14 <= 0 || d - i * 14 > l.len) continue; gx.beginPath(); gx.moveTo(p[0], p[1]); gx.lineTo(r[0], r[1]); gx.lineWidth = 2; gx.strokeStyle = `rgba(160,240,244,${((1 - i / 8) * .7 * a).toFixed(3)})`; gx.stroke(); } }

  // ---------- จุดแสงนีออน ใช้หน้าเดียวคือยอดงานทั้งปี
  const N = 2728, px = new Float32Array(N), py = new Float32Array(N), pa = new Float32Array(N), sx = new Float32Array(N), sy = new Float32Array(N), sa = new Float32Array(N), buf = new Float32Array(N * 7);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, h1 = new Float32Array(N), h2 = new Float32Array(N); for (let i = 0; i < N; i++) { h1[i] = rnd(); h2[i] = rnd(); }
  let form = null, shape = null, change = null, lamp = 1, lampTo = 1, gl, prog, vbo, loc, ctx2, drawn = 0; const out = new Float32Array(7);
  function setForm(f, instant, dur = 1500) {
    if (f === form) return; const first = f && !form; form = f; if (f) shape = f; if (instant) { change = null; drawn = -1; return; }
    if (first && !change) for (let i = 0; i < N; i++) { px[i] = h2[i] * W; py[i] = H + 20 + h1[i] * 120; pa[i] = 0; } sx.set(px); sy.set(py); sa.set(pa); change = { t0: performance.now(), dur };
  }
  function setFlow(f, delay) { flow = f; flowA = still ? 1 : 0; flowAt = performance.now() + (delay || 0); }
  function initGL() {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) { ctx2 = canvas.getContext('2d'); return; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }; prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;uniform mediump float s;varying mediump vec4 v;void main(){gl_Position=vec4(p.x/800.-1.,1.-p.y/450.,0.,1.);gl_PointSize=p.z*s*3.2;v=c;}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying mediump vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float r=d*3.2;float core=1.-smoothstep(.62,1.02,r);float halo=pow(max(0.,1.-d),2.4)*.5;vec3 c=mix(v.rgb,vec3(1.),.38*(1.-smoothstep(0.,.75,r)));gl_FragColor=vec4((c*core+v.rgb*halo)*v.a,(core+halo*.25)*v.a);}'));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; gl = null; ctx2 = canvas.getContext('2d'); return; }
    gl.useProgram(prog); vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p'), c = gl.getAttribLocation(prog, 'c'); gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(c); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(c, 4, gl.FLOAT, false, 28, 12);
    loc = gl.getUniformLocation(prog, 's'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function resize() { const s = scaleOf() * Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s)); for (const c of [canvas, neon, plat]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } drawn = -1; }
  function dots(now, T) {
    if (!form && !change && !drawn) return; let n = 0, done = true; const ch = change;
    if (shape && (form || ch)) for (let i = 0; i < N; i++) {
      shape.at(i, out, T); let a = form ? out[6] : 0, x = out[0], y = out[1];
      if (ch) {
        const t = (now - ch.t0 - (form ? (out[0] / W * 800 + h1[i] * 260) : h1[i] * 240)) / (form ? ch.dur : 420); if (t < 1) done = false; const e = t <= 0 ? 0 : t >= 1 ? 1 : form ? 1 - Math.pow(1 - t, 3) : t;
        if (form) { const b = Math.sin(Math.PI * e) * (h2[i] - .5) * 220; x = sx[i] + (x - sx[i]) * e + b; y = sy[i] + (y - sy[i]) * e; a = sa[i] + (a - sa[i]) * Math.min(1, e * 2.2); } else { x = sx[i]; y = sy[i] - e * 30 * h1[i]; a = sa[i] * (1 - e); }
      }
      px[i] = x; py[i] = y; pa[i] = a; if (a < .01) continue; const b = n++ * 7; buf[b] = x; buf[b + 1] = y; buf[b + 2] = out[2]; buf[b + 3] = out[3]; buf[b + 4] = out[4]; buf[b + 5] = out[5]; buf[b + 6] = a;
    }
    if (ch && done) change = null; drawn = n; const s = canvas.width / W;
    if (gl) { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(loc, s); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, n * 7)); gl.drawArrays(gl.POINTS, 0, n); }
    else if (ctx2) { ctx2.setTransform(s, 0, 0, s, 0, 0); ctx2.clearRect(0, 0, W, H); for (let i = 0; i < n; i++) { const b = i * 7, r = buf[b + 2] / 2; ctx2.fillStyle = `rgba(${buf[b + 3] * 255 | 0},${buf[b + 4] * 255 | 0},${buf[b + 5] * 255 | 0},${buf[b + 6].toFixed(2)})`; ctx2.fillRect(buf[b] - r, buf[b + 1] - r, r * 2, r * 2); } }
  }

  const draw = now => { const T = still ? 12.4 : now / 1000; lamp += (lampTo - lamp) * (still ? 1 : .05); hush += (hushTo - hush) * (still ? 1 : .06); platform(T); trails(T); dots(now, T); };
  function frame(now) {
    if (flight) { const t = Math.min(1, (now - flight.t0) / flight.dur), e = ease(t); Object.assign(cam, flight.p.at(e)); weights = weightsAt(flight, t); place(); if (t >= 1) { weights = { [flight.to.art]: flight.to.dim }; flight = null; place(); } }
    draw(now); if (!still) requestAnimationFrame(frame);
  }
  function init(o) {
    world = o.world; canvas = o.canvas; neon = o.neon; nx = neon.getContext('2d'); plat = o.plat; gx = plat.getContext('2d'); scaleOf = o.scale; still = !!o.still;
    for (const k in ART) { const im = new Image(); im.src = `assets/city/${ART[k].file}.webp`; im.alt = ''; im.decoding = 'async'; im.className = 'art'; im.style.visibility = 'hidden'; (DAY[k] ? o.day : world).appendChild(im); el[k] = im; }
    initGL(); resize(); place(); if (!still) requestAnimationFrame(frame);
  }
  const paint = () => { resize(); place(); draw(performance.now()); };
  return { init, fly, setForm, setFlow, smooth, resize, paint, pointOnStage, lamp: v => { lampTo = v; if (still) lamp = v; }, hush: v => { hushTo = v; if (still) hush = v; }, N, get still() { return still; }, first: () => el.city.decode ? el.city.decode().catch(() => 0) : Promise.resolve(), ready: () => Promise.all(Object.values(el).map(i => i.decode ? i.decode().catch(() => 0) : 0)) };
})();
