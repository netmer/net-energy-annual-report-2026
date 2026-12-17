// ============================================================
// รูปทรงที่จุดแสงไปเรียงตัว (Forms) และกราฟที่วาดด้วย DOM/SVG (Charts)
// จุดแสง 1 ดวง = งานพัฒนา 1 งาน สีเขียว = งานของม่อน
// ============================================================
(function () {
  const R = window.REPORT, N = City.N, TAU = Math.PI * 2, GOLD = 2.399963;
  const C = { hot: [1, .773, .431], mon: [.24, .80, .61] }, HEX = ['#35b58a', '#4f9df0', '#f0744a'];
  let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const perm = new Uint16Array(N).map((_, i) => i); for (let i = N - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0, t = perm[i]; perm[i] = perm[j]; perm[j] = t; }

  function make(n, size, glow = 0, sway = .7) {
    const F = { n, glow, x: new Float32Array(n), y: new Float32Array(n), c: new Array(n), a: new Float32Array(n).fill(1), size };
    F.at = (i, o, T) => { const c = F.c[i]; o[0] = F.x[i] + Math.sin(T * 1.3 + i * 1.91) * sway; o[1] = F.y[i] + Math.cos(T * 1.1 + i * 2.37) * sway; o[2] = size; o[3] = c[0]; o[4] = c[1]; o[5] = c[2]; o[6] = F.a[i] * (.88 + .12 * Math.sin(T * 2 + i)); };
    return F;
  }
  const build = {
    // ยอดทั้งปี เรียงเป็นตัวเลข
    year() {
      const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const g = c.getContext('2d', { willReadFrequently: true });
      g.font = "700 520px 'Bai Jamjuree'"; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.letterSpacing = '-4px'; g.fillText(N.toLocaleString('en-US'), 800, 600);
      const d = g.getImageData(0, 0, 1600, 900).data, hit = (x, y) => d[((y | 0) * 1600 + (x | 0)) * 4 + 3] > 128;
      const grid = p => { const o = [], q = p * .866; for (let r = 0, y = 150; y < 760; y += q, r++) for (let x = 40 + (r % 2) * p / 2; x < 1560; x += p) if (hit(x, y)) o.push([x, y]); return o; };
      let lo = 4, hi = 18; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; grid(m).length >= N ? lo = m : hi = m; }
      const pts = grid(lo); while (pts.length > N) pts.splice(rnd() * pts.length | 0, 1);
      const F = make(N, lo * .74, .12, .5); for (let i = 0; i < N; i++) { const p = pts[perm[i]]; F.x[i] = p[0]; F.y[i] = p[1]; const t = .86 + rnd() * .14; F.c[i] = [1, .78 * t, .36 + rnd() * .12]; } return F;
    },
    // แยกตามระบบ: วงใหญ่คืองานมาก งานของม่อนอยู่กลางวง ELMER
    systems() { const F = make(N, 6.8, .06, .5); let i = 0; R.systems.forEach((m, k) => { const p = S.at[k]; for (let j = 0; j < m.n; j++, i++) { const r = S.c * Math.sqrt(j + .5), a = j * GOLD; F.x[i] = p[0] + r * Math.cos(a); F.y[i] = p[1] + r * Math.sin(a); F.c[i] = j < (m.mon || 0) ? C.mon : C.hot; } }); return F; },
    // งานพัฒนา 5 สัปดาห์ งานของม่อนอยู่กลางวง
    weeks() { const tot = R.round.commits, F = make(tot, 9, .1, .8); let i = 0; R.round.weeks.forEach((n, k) => { for (let j = 0; j < n; j++, i++) { const r = W.c * Math.sqrt(j + .5), a = j * GOLD; F.x[i] = W.x(k) + r * Math.cos(a); F.y[i] = W.y + r * Math.sin(a); F.c[i] = j < R.round.mon[k] ? C.mon : C.hot; } }); return F; },
    // ตึก 12 เดือน 1 หน้าต่าง = 1 งาน
    towers() { const tot = R.year.commits, F = make(tot, 6.6, .06, 0); let i = 0; R.commits.forEach((m, k) => { for (let j = 0; j < m.n; j++, i++) { F.x[i] = T.left(k) + 9 + (j % T.per) * T.p; F.y[i] = T.base - 10 - (j / T.per | 0) * T.p; const t = rnd(); F.c[i] = [1, .70 + t * .14, .30 + t * .22]; F.a[i] = .7 + t * .3; } }); return F; },
    // แสงวิ่งตามเส้นเวลาของวัน
    day() { const n = 460, F = { n, glow: 1 }; const h = new Float32Array(n).map(rnd), s = new Float32Array(n).map(() => (rnd() + rnd() - 1) * 13); F.at = (i, o, T2) => { const u = (h[i] + T2 * .022) % 1, [x, y] = arcAt(u); o[0] = x + s[i] * .8; o[1] = y + s[i]; o[2] = 2.2 + (i % 5) * .5; o[3] = 1; o[4] = .8; o[5] = .52; o[6] = .95 * Math.min(1, u * 12, (1 - u) * 12) * (.7 + .3 * Math.sin(T2 * 3 + i)); }; return F; },
  };
  const S = { c: 5.3, at: [[254, 500], [576, 500], [882, 322], [1077, 322], [1260, 322], [1432, 322], [882, 600], [1077, 600], [1260, 600], [1432, 600]] };
  const W = { c: 7.4, y: 430, x: k => 246 + k * 277 };
  const T = { base: 672, per: 10, p: 7.6, w: 88, step: 1420 / 12, left: k => 90 + k * 1420 / 12 + (1420 / 12 - 88) / 2 };
  const arcAt = u => { const a = Math.PI * (1.03 - 1.06 * u); return [800 + 640 * Math.cos(a), 812 - 560 * Math.sin(a)]; };
  const cache = {}; window.Forms = { get: k => k ? (cache[k] ??= build[k]()) : null, S, W, T, arcAt };

  const el = (p, tag, cls, html, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) e.style.cssText = css; p.appendChild(e); return e; };
  const fmt = n => n.toLocaleString('en-US'), NS = 'http://www.w3.org/2000/svg';
  const svg = (p, tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const tipOf = (e, t, s) => { e.dataset.tip = t; e.dataset.tips = s; };

  const Charts = {
    // คลิกจาก Google รายเดือน
    clicks(f) {
      const d = R.seo.monthly, max = Math.max(...d.map(m => m.clicks)), H = f.clientHeight || 250;
      d.forEach((m, i) => { const h = m.clicks / max * (H - 34), hit = el(f, 'div', 'hit'), peak = m.clicks === max, part = m.days < 28; el(hit, 'div', 'bar' + (peak ? ' peak' : '') + (part ? ' part' : ''), '', `height:${h}px;--d:${1.2 + i * .07}s`); if (peak || i >= d.length - 2 || !i) { const v = el(hit, 'em', '', fmt(m.clicks), `bottom:${h + 6}px;--d:${1.8 + i * .07}s`); v.dataset.in = 'rise'; } el(hit, 'small', '', m.m + (part ? '<br>16 วัน' : '')); tipOf(hit, m.m + (part ? ' (16 วัน)' : ''), `${fmt(m.clicks)} คลิก จากการแสดงผล ${fmt(m.impr)} ครั้ง`); });
    },
    // อันดับของหลักสูตร: ฟอง 1 ฟอง = 1 หลักสูตร ขนาดตามจำนวนคลิก วิ่งจากอันดับรอบก่อนมาอันดับรอบนี้
    ranks(s) {
      const L = 110, Rr = 1490, P0 = 2.7, mx = Math.log(34 / P0), X = p => L + Math.log(Math.max(P0, p) / P0) / mx * (Rr - L), top = 268, bot = 750, mid = (top + bot) / 2;
      svg(s, 'rect', { class: 'zone', x: L - 20, y: top - 10, width: X(10) - L + 20, height: bot - top + 20, rx: 6 });
      [3, 5, 10, 20, 30].forEach(p => { svg(s, 'line', { class: 'tick', x1: X(p), x2: X(p), y1: top - 10, y2: bot + 10 }); svg(s, 'text', { class: 'axis', x: X(p), y: bot + 38, 'text-anchor': 'middle' }, `อันดับ ${p}`); });
      svg(s, 'text', { class: 'axis', x: L - 6, y: top + 18 }, 'หน้าแรก'); svg(s, 'text', { class: 'axis', x: X(10) + 14, y: top + 18 }, 'หน้า 2 เป็นต้นไป');
      const list = R.seo.courses.filter(c => c.pos != null).sort((a, b) => b.clicks - a.clicks), r = c => Math.max(9, Math.sqrt(c.clicks) * 3.15), put = [];
      const upC = list.find(c => c.name === 'forklift'), dnC = list.find(c => c.name === 'ดับเพลิงขั้นต้น');
      // สองหลักสูตรที่ขยับมากที่สุดมีแถวของตัวเอง เว้นที่ให้เส้นทางกับชื่อ
      const lane = [[upC, top + 66], [dnC, bot - 62]], block = lane.flatMap(([c, y]) => { const a = X(c.prevPos), b = X(c.pos), o = []; for (let x = Math.min(a, b); x <= Math.max(a, b) + (c === dnC ? 190 : 0); x += 14) o.push({ x, y, q: c === upC ? 30 : 24 }); return o; });
      lane.forEach(([c, y]) => put.push({ x: X(c.pos), y, q: r(c), c }));
      list.filter(c => c !== upC && c !== dnC).forEach(c => { const x = X(c.pos), q = r(c); let y = mid; for (let k = 0; k < 600; k++) { y = mid + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2; if (y - q < top - 4 || y + q > bot + 4) continue; if (put.concat(block).every(p => Math.hypot(p.x - x, p.y - y) > p.q + q + 4)) break; } put.push({ x, y, q, c }); });
      put.forEach((p, i) => { const c = p.c, mv = c === upC ? ' up' : c === dnC ? ' down' : '', x0 = X(c.prevPos ?? c.pos), d = (1 + (i % 12) * .05).toFixed(2); if (mv) svg(s, 'path', { class: 'trail', pathLength: 1, d: `M${x0} ${p.y}L${p.x} ${p.y}`, style: `--d:${d}s` }); const g = svg(s, 'g', { class: 'bub hit' + (c.pos > 10 ? ' out' : '') + mv, style: `--x0:${x0.toFixed(1)}px;--x1:${p.x.toFixed(1)}px;--y:${p.y.toFixed(1)}px;--d:${d}s` }); svg(g, 'circle', { r: p.q.toFixed(1) }); tipOf(g, c.name === 'forklift' ? 'รถยก (forklift)' : c.name, `อันดับ ${c.pos}${c.prevPos ? ` (รอบก่อน ${c.prevPos})` : ''} คลิก ${fmt(c.clicks)} ครั้ง`); });
      const text = (x, y, t, sub, anchor, cls = '') => { const e = svg(s, 'text', { class: 'lab ' + cls, x, y, 'text-anchor': anchor, style: '--d:1.4s;pointer-events:none' }); svg(e, 'tspan', {}, t); if (sub) svg(e, 'tspan', { class: 's', x, dy: 22 }, sub); };
      const inside = { 'ช่างไฟฟ้า ระดับ 1': ['ช่างไฟฟ้า', 1], 'สถานที่ใช้ LPG': ['LPG', 1], 'สถานที่เก็บรักษาน้ำมัน': ['เก็บน้ำมัน'], 'สถานีบริการน้ำมัน': ['ปั๊ม'], 'สถานที่ใช้ NG': ['NG'], 'G CP': ['G CP'] };
      put.forEach(p => { const n = inside[p.c.name]; if (n) text(p.x, p.y + (n[1] ? -3 : 6), n[0], n[1] ? `${fmt(p.c.clicks)} คลิก` : '', 'middle', 'in'); });
      const U = put[0], V = put[1]; text(X(upC.prevPos) + 14, U.y - 2, 'รถยก', `จาก ${upC.prevPos} ขึ้นมา ${upC.pos}`, 'start'); text(V.x + V.q + 14, V.y - 2, 'ดับเพลิงขั้นต้น', `จาก ${dnC.prevPos} ลงไป ${dnC.pos}`, 'start');
    },
    systems(f) { R.systems.forEach((m, k) => { const [x, y] = S.at[k], top = k < 2 ? 684 : y < 400 ? 420 : 684; const e = el(f, 'div', 'at', `<div class="num" style="font-size:${k < 2 ? 46 : 32}px">${fmt(m.n)}</div><p class="cap" style="font-size:${k < 2 ? 21 : 18}px">${m.name}</p>`, `left:${x - 150}px;width:300px;top:${top}px;text-align:center;--d:${(1 + k * .08).toFixed(2)}s`); e.dataset.in = 'rise'; }); },
    towers(f) { R.commits.forEach((m, k) => { const x = T.left(k), h = m.n ? Math.ceil(m.n / T.per) * T.p + 12 : 6; el(f, 'div', 'tower', '', `left:${x}px;width:${T.w}px;top:${T.base - h}px;height:${h}px;--d:${(.4 + k * .06).toFixed(2)}s`); el(f, 'div', 'at num', m.n || '', `left:${x - 14}px;width:${T.w + 28}px;text-align:center;top:${T.base - h - 34}px;font-size:24px;--d:${(1.5 + k * .06).toFixed(2)}s`).dataset.in = 'rise'; }); },
    ribbon(f) { const p = f.dataset.v.split(',').map(Number), t = p.reduce((a, b) => a + b); HEX.forEach((c, i) => el(f, 'i', '', '', `flex:${p[i] / t};background:${c};--d:${1 + i * .14}s`)); },
    arc(s) { let d = ''; for (let i = 0; i <= 80; i++) { const [x, y] = arcAt(i / 80); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } svg(s, 'path', { d, pathLength: 1 }); s.dataset.u.split(',').forEach((u, i) => { const [x, y] = arcAt(+u); svg(s, 'circle', { cx: x, cy: y, r: 9, style: `--d:${(.6 + i * .35).toFixed(2)}s` }); }); },
  };
  window.Charts = Charts;

  // ตารางของแต่ละกราฟ
  const tr = (a, t = 'td') => '<tr>' + a.map(x => `<${t}>${x}</${t}>`).join('') + '</tr>', table = (h, r) => `<table><thead>${tr(h, 'th')}</thead><tbody>${r.map(x => tr(x)).join('')}</tbody></table>`;
  window.Sheets = {
    clicks: () => ['คลิกจาก Google รายเดือน', table(['เดือน', 'คลิก', 'แสดงผล', 'วัน'], R.seo.monthly.map(m => [m.m, fmt(m.clicks), fmt(m.impr), m.days]))],
    ranks: () => ['อันดับของแต่ละหลักสูตร', table(['หลักสูตร', 'อันดับ', 'เดิม', 'คลิก', 'เดิม'], [...R.seo.courses].sort((a, b) => b.clicks - a.clicks).map(c => [c.name === 'forklift' ? 'รถยก (forklift)' : c.name, c.pos.toFixed(1), c.prevPos == null ? '' : c.prevPos.toFixed(1), fmt(c.clicks), fmt(c.prev)]))],
    towers: () => ['งานพัฒนารายเดือน', table(['เดือน', 'งาน'], R.commits.map(m => [m.m, fmt(m.n)]))],
  };
})();
