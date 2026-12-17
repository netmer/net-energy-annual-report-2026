// ============================================================
// เมือง NET: ภาพเมืองกับภาพย่านที่ละลายต่อกันตอนเปลี่ยนหน้า เส้นแสงนีออนตามถนน และจุดแสง 2,728 จุดในหน้ายอดทั้งปี
// cx,cy,w ใน ART = ตำแหน่งของย่านนั้นบนภาพเมือง (1536 × 1024) ใช้ตอนซูมจากเมืองเข้าย่าน
// ============================================================
window.City = (function () {
  const W = 1600, H = 900, NW = 1536, NH = 1024;
  const A = (file, cx, cy, w) => ({ file, cx, cy, w });
  const ART = {
    city: A('city', 768, 512, 1536), dawn: A('dawn', 768, 512, 1536),
    centre: A('centre', 751, 402, 584), cards: A('cards', 280, 450, 620), water: A('water', 450, 235, 500), studio: A('studio', 450, 250, 520),
    hub: A('tower', 1105, 280, 480), office: A('office', 1255, 450, 480), shops: A('shops', 1180, 690, 560),
    search: A('light', 1900, 830, 820), fleet: A('fleet', 751, 402, 620), scan: A('scan', 751, 402, 620), guard: A('guard', 751, 402, 620), plan: A('plan', 372, 690, 600), choice: A('choice', 780, 480, 620), split: A('split', 1255, 450, 560), teams: A('teams', 780, 480, 620), year: A('year', 372, 690, 600),
  };
  const DAY = { dawn: 1, plan: 1, choice: 1, split: 1, teams: 1 };
  const isCity = a => a === 'city' || a === 'dawn';

  let canvas, scaleOf = () => 1, still = false;

  // ---------- ภาพ: วาดลงผืนผ้าใบสองผืน (กลางคืน กับกลางวัน)
  // แต่ละภาพมีจุดกึ่งกลาง x,y ความกว้าง w บนเวที และความทึบ a  เปลี่ยนหน้า = ค่าเหล่านี้ไหลไปหาค่าใหม่พร้อมกันทั้งหมด
  const now = {}, pic = {}, born = {}; let flight = null, dirty = true, nightX, dayX, skyX;
  const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const glide = t => 1 - Math.pow(1 - Math.pow(t, 1.7), 2.6), settle = t => 1 - Math.pow(1 - t, 3);   // ออกตัวนุ่มแล้วค่อย ๆ จอด / กดรัวระหว่างทางให้ไหลต่อเลย
  const shownA = k => now[k] ? now[k].a : 0;
  const pointOnStage = (s, px, py) => [s.x + (px - NW / 2) * s.w / NW, s.y + (py - NH / 2) * s.w / NW];
  // ภาพ b อยู่ตรงไหนเมื่อภาพ a อยู่ที่ r : ตึกในเมืองใช้ตำแหน่งจริงของตึกนั้น (ซูมเข้าออก) ส่วนย่านกับย่านใช้กรอบเดียวกัน (ภาพละลายต่อกันอยู่กับที่)
  function beside(a, b, r) { if (a === 'search' || b === 'search' || !(isCity(a) || isCity(b)) || a === b) return { x: r.x, y: r.y, w: r.w }; const A = ART[a], B = ART[b], z = r.w / A.w; return { x: r.x + (B.cx - A.cx) * z, y: r.y + (B.cy - A.cy) * z, w: B.w * z }; }

  function fly(spec, instant) {
    const to = spec.art || 'city', dim = spec.dim == null ? 1 : spec.dim, T = { x: spec.x, y: spec.y, w: spec.w }, seen = Object.keys(now).filter(k => now[k].a > .004), lead = seen.filter(k => k !== to).sort((p, q) => now[q].a - now[p].a)[0];
    dirty = true; if (instant) { for (const k in now) delete now[k]; now[to] = { ...T, a: dim }; flight = null; return 0; }
    const turn = seen.some(k => !DAY[k] !== !DAY[to]) && dim > 0, busy = !!flight, moves = [];
    const go = (k, from, end, a0, a1, hold) => { const r = end.w / from.w; moves.push({ k, from, end, a0, a1, hold, r }); now[k] = { ...from, a: a0 }; };
    if (dim > 0) go(to, shownA(to) > .004 ? { ...now[to] } : lead ? beside(lead, to, now[lead]) : { x: T.x, y: T.y + 34, w: T.w * .94 }, T, turn && shownA(to) <= .004 ? dim : shownA(to), dim);
    for (const k of seen) { if (k === to && dim > 0) continue; const c = { ...now[k] }; go(k, c, dim > 0 ? beside(to, k, T) : { x: c.x, y: c.y - 14, w: c.w * 1.03 }, c.a, 0, turn && !DAY[k] !== !DAY[to]); }   // ค่ำกับเช้าอยู่คนละผืน ผืนเช้าถูกเปิดด้วยแสงกวาด จึงไม่ต้องจาง
    const far = moves.reduce((m, v) => v.k === to || dim === 0 ? Math.max(m, Math.hypot(v.end.x - v.from.x, v.end.y - v.from.y) / 900 + Math.abs(Math.log(v.r)) * .8) : m, 0), dur = turn ? 2300 : moves.length ? 1250 + Math.min(650, far * 620) : 0;
    flight = { moves, t0: performance.now(), dur, ease: busy ? settle : glide }; return dur;
  }
  function step(t) {
    const f = flight, e = f.ease(t), m = ss(.06, .74, t);
    for (const v of f.moves) { const u = Math.abs(v.r - 1) < .002 ? e : (Math.pow(v.r, e) - 1) / (v.r - 1), n = now[v.k]; n.x = v.from.x + (v.end.x - v.from.x) * u; n.y = v.from.y + (v.end.y - v.from.y) * u; n.w = v.from.w + (v.end.w - v.from.w) * u; n.a = v.hold ? v.a0 : v.a0 + (v.a1 - v.a0) * m; }
    if (t >= 1) { for (const v of f.moves) if (v.a1 < .004) delete now[v.k]; flight = null; }
    dirty = true;
  }

  // ย่อภาพเตรียมไว้หลายขนาด แล้วผสมขนาดที่ใกล้กัน ใบไม้กับหน้าต่างเล็ก ๆ จึงไม่ยิบตอนภาพเล็กลง
  function shrink(k, im) {
    const out = [im]; for (const w of [1086, 768, 543]) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = Math.round(w * NH / NW); g.imageSmoothingQuality = 'high'; g.drawImage(out[out.length - 1], 0, 0, c.width, c.height); out.push(c); }
    const c = document.createElement('canvas'); c.width = NW; c.height = NH; c.getContext('2d').drawImage(im, 0, 0, NW, NH); out[0] = c; pic[k] = out; born[k] = performance.now(); dirty = true;
  }
  // สีของปี 2027: แสงกวาดจากขอบขวาไปทั่วจอ  reach = รัศมีที่เปิดแล้ว (0 = กลางคืน, FULL = เช้าเต็มจอ)
  const FULL = 2240; let reach = 0, sweep = null, skyArt = null, skyDirty = true, ox = 1640, oy = 260;   // ox oy = จุดที่แสงเริ่มกวาด
  function drawSky(ripple) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#85CED1'; g.fillRect(0, 0, W, H);
    const tint = (x, y, stops) => { const q = g.createLinearGradient(0, 0, x, y); stops.forEach(([o, a]) => q.addColorStop(o, `rgba(42,148,162,${a})`)); g.fillStyle = q; g.fillRect(0, 0, W, H); }; tint(0, H, [[0, .3], [.34, 0], [1, 0]]); tint(W, 0, [[0, .3], [.4, 0], [.6, 0], [1, .3]]);
    if (ripple) { const h = W * ripple.naturalHeight / ripple.naturalWidth; g.imageSmoothingQuality = 'high'; g.drawImage(ripple, 0, H - h, W, h); } skyArt = c; skyDirty = dirty = true;
  }
  function open(g) { if (reach >= FULL) return; g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; const q = g.createRadialGradient(ox, oy, Math.max(0, reach - 420), ox, oy, Math.max(1, reach)); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  function paintSky() { const g = skyX, s = g.canvas.width / W; skyDirty = false; g.setTransform(s, 0, 0, s, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); if (!reach || !skyArt) return; g.drawImage(skyArt, 0, 0, W, H); open(g); }
  function tone(day, instant, x = 1640, y = 260) { const to = day ? FULL : 0; if (day && !reach) { ox = x; oy = y; } if (instant) { reach = to; sweep = null; skyDirty = dirty = true; return; } if ((sweep ? sweep.to : reach) === to) return; sweep = { from: reach, to, t0: performance.now(), dur: 2100 * Math.max(.35, Math.abs(to - reach) / FULL) }; }
  function widen(ms) { const t = Math.min(1, Math.max(0, (ms - sweep.t0) / sweep.dur)), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; reach = sweep.from + (sweep.to - sweep.from) * e; skyDirty = dirty = true; if (t >= 1) sweep = null; }

  function paintArt(t) {
    for (const [g, day] of [[nightX, false], [dayX, true]]) {
      const list = day && !reach ? [] : Object.keys(now).filter(k => !!DAY[k] === day && now[k].a > .003 && pic[k]); if (!list.length && !g._full) continue; g._full = list.length;
      const s = g.canvas.width / W; g.setTransform(s, 0, 0, s, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';   // บวกกันตรง ๆ ความสว่างรวมจึงคงที่ตลอดช่วงที่สองภาพละลายต่อกัน
      for (const k of list) {
        const n = now[k], fresh = still ? 1 : ss(0, 450, t - born[k]), p = Math.max(0, Math.log2(NW / Math.max(1, n.w * s)) * 2), i = Math.min(3, Math.floor(p)), mix = i < 3 ? ss(.72, 1, p - i) : 0, h = n.w * NH / NW; if (fresh < 1) dirty = true;
        const put = (c, a) => { if (a < .002) return; g.globalAlpha = a; g.drawImage(c, n.x - n.w / 2, n.y - h / 2, n.w, h); }; put(pic[k][i], n.a * fresh * (1 - mix)); if (mix) put(pic[k][i + 1], n.a * fresh * mix);
      }
      g.globalAlpha = 1; if (day && list.length) open(g);
    }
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
  let neon, nx, plat, gx, flow = null, flowTo = null, flowAt = 0, flowA = 0, hush = 0, hushTo = 0;
  function at(l, d) { if (d <= 0) return l.p[0]; if (d >= l.len) return l.p[l.p.length - 1]; let a = 0, b = l.L.length - 1; while (b - a > 1) { const m = a + b >> 1; l.L[m] <= d ? a = m : b = m; } const f = (d - l.L[a]) / (l.L[b] - l.L[a] || 1); return [l.p[a][0] + (l.p[b][0] - l.p[a][0]) * f, l.p[a][1] + (l.p[b][1] - l.p[a][1]) * f]; }
  // หัวสว่าง หางค่อย ๆ จาง (ไล่สีตามแนวจากหัวไปหาง)
  function comet(l, d, tail, w, rgb, alpha, map) {
    const d1 = Math.min(d, l.len), d0 = Math.max(0, d - tail); if (d1 - d0 < 2) return; const n = Math.max(2, Math.ceil((d1 - d0) / 10)), p = []; for (let i = 0; i <= n; i++) p.push(map(at(l, d1 - (d1 - d0) * i / n)));
    const a = p[0], b = p[n], k = (1 - (d - d1) / tail) * Math.min(1, d / tail), g = (m, c0) => { const q = nx.createLinearGradient(a[0], a[1], b[0] + .01, b[1]); q.addColorStop(0, `rgba(${c0},${(m * k).toFixed(3)})`); q.addColorStop(.22, `rgba(${rgb},${(m * k * .72).toFixed(3)})`); q.addColorStop(1, `rgba(${rgb},0)`); return q; };
    nx.beginPath(); nx.moveTo(a[0], a[1]); for (let i = 1; i <= n; i++) nx.lineTo(p[i][0], p[i][1]); nx.lineJoin = 'round';
    for (const [m, s] of [[5.4, .10], [2.8, .20]]) { nx.lineWidth = w * m; nx.strokeStyle = g(alpha * s, rgb); nx.stroke(); } nx.lineWidth = Math.max(1.3, w * .8); nx.strokeStyle = g(alpha, '242,255,255'); nx.stroke();
  }
  function trails(T) {
    const s = neon.width / W; nx.setTransform(s, 0, 0, s, 0, 0); nx.clearRect(0, 0, W, H); nx.globalCompositeOperation = 'lighter'; nx.lineCap = 'round';
    for (const art in ROAD) {
      const wt = shownA(art) * lamp * (1 - hush); if (wt < .01) continue; const R = ROAD[art], r = now[art], k = r.w / NW, map = p => pointOnStage(r, p[0], p[1]);
      R.lines.forEach((l, j) => { const n = Math.max(1, Math.round(l.len / R.gap)), span = l.len + R.tail; for (let i = 0; i < n; i++) { const d = (T * R.v * (.85 + (j * 37 % 10) / 30) + (i + (j * .37) % 1) * span / n) % span; comet(l, d, R.tail, Math.max(1.4, R.w * k), R.green ? GREEN : NEON[(i + j) % 3 === 2 ? 2 : j % 2], wt * .95, map); } });
    }
    if (flow !== flowTo && flowA < .02) flow = flowTo; flowA = near(flowA, flow && flow === flowTo && T * 1000 > flowAt ? 1 : 0, 2.6);
    if (flow && flowA > .01) flow.lines.forEach((l, j) => { const span = l.len + flow.tail; for (let i = 0; i < (flow.n || 1); i++) comet(l, (T * flow.v + (i + j * .41) * span / (flow.n || 1)) % span, flow.tail, flow.w, flow.rgb || NEON[0], flowA * (flow.a || 1), p => p); });
  }
  // วงแหวนแสงใต้เกาะ ให้เมืองเหมือนลอยอยู่บนแท่นฉายภาพ ส่วนหน้ากราฟเป็นลายวงจรจาง ๆ
  const PCB = [[[1600, 210], [1480, 210], [1420, 150], [1290, 150]], [[1600, 250], [1500, 250], [1380, 130], [1210, 130]], [[1600, 320], [1556, 320], [1540, 304], [1540, 236]], [[1600, 640], [1560, 640], [1544, 656], [1544, 790]], [[0, 700], [34, 700], [56, 722], [56, 830], [96, 870], [420, 870]], [[0, 760], [22, 760], [38, 776], [38, 842], [84, 888], [760, 888]], [[1600, 720], [1572, 720], [1564, 728], [1564, 852], [1528, 888], [1010, 888]]].map(p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, len: L[L.length - 1] }; });
  function platform(T) {
    const s = plat.width / W; gx.setTransform(s, 0, 0, s, 0, 0); gx.clearRect(0, 0, W, H); let shown = 0;
    for (const k in now) {
      const r = now[k], v = r.a * (DAY[k] ? 1 - lamp : lamp), x = r.x, y = r.y + r.w * .022, w = r.w; shown += r.a; if (v < .01 || k === 'plan' || k === 'scan' || k === 'split') continue; const rgb = DAY[k] ? '255,255,255' : '133,206,209', c = DAY[k] ? 1.5 : 1;
      [[.515, .50, 1.6, [w * .16, w * .03], 9], [.553, .34, 1, [w * .012, w * .016], -5], [.60, .26, 1.4, [w * .42, w * .10], -7], [.66, .12, 1, [], 0]].forEach(([q, a, lw, dash, sp]) => { gx.beginPath(); gx.ellipse(x, y, w * q, w * q * .60, 0, 0, Math.PI * 2); gx.setLineDash(dash); gx.lineDashOffset = T * sp; gx.lineWidth = lw; gx.strokeStyle = `rgba(${rgb},${(a * v * c).toFixed(3)})`; gx.stroke(); });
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
  function setFlow(f, delay) { flowTo = f; if (still) { flow = f; flowA = f ? 1 : 0; } flowAt = performance.now() + (delay || 0); }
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
  function resize() { const s = scaleOf() * Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s)); for (const c of [canvas, neon, plat]) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const k = Math.min(1, 2560 / w); for (const g of [nightX, dayX, skyX]) { const c = g.canvas, a = Math.round(w * k), b = Math.round(h * k); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; g.imageSmoothingQuality = 'high'; dirty = skyDirty = true; } } drawn = -1; }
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

  let last = 0, dt = 0; const near = (v, to, rate) => still ? to : v + (to - v) * (1 - Math.exp(-dt * rate));
  const draw = ms => { const T = still ? 12.4 : ms / 1000; dt = Math.min(.1, Math.max(0, T - last)); last = T; lamp = near(lamp, lampTo, 3); hush = near(hush, hushTo, 3.6); if (sweep) widen(ms); if (skyDirty) paintSky(); if (dirty) { dirty = false; paintArt(ms); } platform(T); trails(T); dots(ms, T); };
  function frame(ms) { if (flight) step(Math.min(1, Math.max(0, (ms - flight.t0) / flight.dur))); draw(ms); if (!still) requestAnimationFrame(frame); }
  const queue = [], loads = {}; let water;
  function feed() { const job = queue[0]; if (!job) return; if (!flight || now[job[0]] || still) { queue.shift(); shrink(...job); job[2](); } if (queue.length) still ? feed() : requestAnimationFrame(feed); }   // เตรียมภาพทีละใบตอนที่จอไม่ได้เล่นอะไรอยู่ จะได้ไม่สะดุด
  function load(k) { return loads[k] ??= new Promise(ok => { const im = new Image(); im.decoding = 'async'; im.src = `assets/city/${ART[k].file}.webp`; im.decode().then(() => { queue.push([k, im, ok]); if (queue.length === 1) feed(); }, () => ok()); }); }
  function init(o) {
    nightX = o.world.getContext('2d'); dayX = o.day.getContext('2d'); skyX = o.sky.getContext('2d'); canvas = o.canvas; neon = o.neon; nx = neon.getContext('2d'); plat = o.plat; gx = plat.getContext('2d'); scaleOf = o.scale; still = !!o.still;
    initGL(); resize(); drawSky(); const im = new Image(); im.src = 'assets/city/ripple.webp'; water = im.decode().then(() => drawSky(im), () => 0); load('city').then(() => { for (const k in ART) load(k); }); if (!still) requestAnimationFrame(frame);
  }
  const paint = () => { resize(); dirty = true; draw(performance.now()); };
  return { init, fly, setForm, setFlow, smooth, resize, paint, pointOnStage, lamp: v => { lampTo = v; if (still) lamp = v; }, hush: v => { hushTo = v; if (still) hush = v; }, N, get still() { return still; }, load, first: () => load('city'), ready: () => Promise.all([water, ...Object.keys(ART).map(load)]), tone,
    // ตอนโหลด: วาดแสงกวาดกับภาพผ่าน ๆ หลังม่านหนึ่งรอบ
    async warm(tick) { await water; now.dawn = { x: 800, y: 500, w: 900, a: .5 }; for (const r of [700, 1500, FULL]) { reach = r; skyDirty = dirty = true; await tick(); } delete now.dawn; reach = 0; skyDirty = dirty = true; await tick(); } };
})();
