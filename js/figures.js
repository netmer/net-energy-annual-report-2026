// ============================================================
// กราฟของเด็ค แต่ละหน้าใช้วิธีวาดต่างกัน: ลำแสง เส้นแสงตกลงมา ผังชิป เส้นกราฟเรืองแสง ตัวเลขนีออน
// สีเขียว = งานของม่อน
// ============================================================
(function () {
  const R = window.REPORT, N = City.N, NS = 'http://www.w3.org/2000/svg', HEX = ['#2bbd84', '#3a86ff', '#e0679c'];
  let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), AQUA = [.45, .95, .95], BLUE = [.30, .60, 1], VIO = [.68, .50, 1];
  // ชื่อหลักสูตรในระบบบางชื่อเป็นชื่อย่อ แสดงเป็นชื่อที่อ่านเข้าใจ
  const NICE = { forklift: 'รถยก (forklift)', 'ADR - พื้นฐาน': 'ADR พื้นฐาน', 'ADR - พื้นฐาน+แท๊งค์': 'ADR พื้นฐานและแท็งก์', 'ดับเพลิง & อพยพหนีไฟ': 'ดับเพลิงและอพยพหนีไฟ', 'อับอากาศ - ผู้อนุญาต': 'อับอากาศ ผู้อนุญาต', 'อับอากาศ - ผู้ปฏิบัติงาน': 'อับอากาศ ผู้ปฏิบัติงาน', 'Trainer -G': 'Trainer G AIS', 'Trainer -E': 'Trainer E AIS', 'refresh E AIS': 'ทบทวน E AIS', 'refresh G AIS': 'ทบทวน G AIS' }, nameOf = c => NICE[c.name] || c.name;
  const build = {
    // ยอดทั้งปี: จุดแสงนีออน 2,728 จุด อยู่ในหลอดนีออนรูปตัวเลข (1 จุด = 1 งาน)
    year() {
      const c = document.createElement('canvas'); c.width = 1600; c.height = 900; const g = c.getContext('2d', { willReadFrequently: true });
      g.font = "700 500px 'Bai Jamjuree'"; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.letterSpacing = '6px'; g.fillText(N.toLocaleString('en-US'), 800, 590); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeText(N.toLocaleString('en-US'), 800, 590);
      const d = g.getImageData(0, 0, 1600, 900).data, hit = (x, y) => d[((y | 0) * 1600 + (x | 0)) * 4 + 3] > 128;
      const grid = p => { const o = [], q = p * .866; for (let r = 0, y = 150; y < 760; y += q, r++) for (let x = 40 + (r % 2) * p / 2; x < 1560; x += p) if (hit(x, y)) o.push([x, y]); return o; };
      let lo = 4, hi = 18; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; grid(m).length >= N ? lo = m : hi = m; }
      const pts = grid(lo); while (pts.length > N) pts.splice(rnd() * pts.length | 0, 1);
      const col = pts.map(p => { const t = (p[0] - 120) / 1360; return t < .5 ? mix(AQUA, BLUE, t * 2) : mix(BLUE, VIO, t * 2 - 1); });
      return { n: N, at: (i, o, T) => { const p = pts[i], k = col[i]; o[0] = p[0]; o[1] = p[1]; o[2] = lo * .56; o[3] = k[0]; o[4] = k[1]; o[5] = k[2]; o[6] = .80 + .20 * Math.sin(T * 1.6 - p[0] * .006 + p[1] * .002); } };
    },
  };
  const cache = {}; window.Forms = { get: k => k ? (cache[k] ??= build[k]()) : null };
  const arcAt = u => { const a = Math.PI * (1.03 - 1.06 * u); return [800 + 640 * Math.cos(a), 812 - 560 * Math.sin(a)]; };
  const M = { base: 652, top: 300, x: k => 90 + (k + .5) * 1420 / 12, max: Math.max(...R.commits.map(m => m.n)) }; M.y = n => M.base - n / M.max * (M.base - M.top);
  const monthPts = R.commits.map((m, k) => [M.x(k), M.y(m.n)]);
  // เส้นโค้งที่ผ่านทุกจุดโดยไม่เหวี่ยงเกินค่าจริง
  function curve(p) { const n = p.length, s = [], m = []; for (let i = 0; i < n - 1; i++) s.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 2 / (1 / s[i - 1] + 1 / s[i])); const o = []; for (let i = 0; i < n - 1; i++) { const h = p[i + 1][0] - p[i][0]; for (let k = 0; k < 24; k++) { const t = k / 24, a = t * t * t, b = t * t; o.push([p[i][0] + h * t, (2 * a - 3 * b + 1) * p[i][1] + (a - 2 * b + t) * h * m[i] + (3 * b - 2 * a) * p[i + 1][1] + (a - b) * h * m[i + 1]]); } } o.push(p[n - 1]); return o; }
  const line = p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, L, len: L[L.length - 1] }; };
  const flows = { day: () => ({ lines: [line(Array.from({ length: 121 }, (_, i) => arcAt(i / 120)))], tail: 330, v: 230, w: 4.5, n: 2 }), months: () => ({ lines: [line(curve(monthPts))], tail: 240, v: 300, w: 5 }) }, fc = {};
  window.Flows = { get: k => k ? (fc[k] ??= flows[k]()) : null };

  const el = (p, tag, cls, html, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) e.style.cssText = css; p.appendChild(e); return e; };
  const fmt = n => n.toLocaleString('en-US');
  const svg = (p, tag, a, txt) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const tipOf = (e, t, s) => { e.dataset.tip = t; e.dataset.tips = s; };
  const grad = (s, id, stops, o = {}) => { const g = svg(s, 'linearGradient', { id, ...o }); stops.forEach(([f, c, a = 1]) => svg(g, 'stop', { offset: f, 'stop-color': c, 'stop-opacity': a })); return g; };
  const path = p => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');

  const Charts = {
    // คลิกจาก Google รายเดือน
    // คลิกเฉลี่ยต่อวันของแต่ละเดือน เดือน ธ.ค. มี 16 วันก็เทียบกันได้
    clicks(f) {
      const d = R.seo.monthly, per = m => m.clicks / m.days, max = Math.max(...d.map(per)), H = f.clientHeight || 250;
      d.forEach((m, i) => { const h = per(m) / max * (H - 34), hit = el(f, 'div', 'hit'), peak = per(m) === max; el(hit, 'div', 'bar' + (peak ? ' peak' : ''), '', `height:${h}px;--d:${1.2 + i * .07}s`); const v = el(hit, 'em', '', Math.round(per(m)), `bottom:${h + 6}px;--d:${1.8 + i * .07}s`); v.dataset.in = 'rise'; el(hit, 'small', '', m.m); tipOf(hit, m.m, `เฉลี่ยวันละ ${Math.round(per(m))} คลิก รวม ${fmt(m.clicks)} คลิกใน ${m.days} วัน`); });
    },
    // ค่าใช้จ่าย IT ทั้งปี: ลำแสงยาวตามยอดของแต่ละหมวด ตัวเลขปัดเป็นหลักพัน
    costs(f) {
      const C = R.costs, X = 470, K = 430 / C.groups[0][1], Y = 392, P = 58;
      C.groups.forEach(([name, n, what], k) => {
        const y = Y + k * P, w = Math.max(8, n * K), d = .9 + k * .12, hit = el(f, 'div', 'at hit', '', `left:82px;top:${y - 28}px;width:1436px;height:56px`); tipOf(hit, name, `${fmt(n)} บาท ${what}`);
        el(f, 'p', 'at cap', name, `left:92px;top:${y - 17}px;--d:${d}s`).dataset.in = 'rise';
        el(f, 'i', 'beam', '', `left:${X}px;top:${y - 8}px;width:${w.toFixed(1)}px;height:16px;--d:${d + .1}s`);
        const v = el(f, 'div', 'at num', fmt(n), `left:${(X + w + 20).toFixed(1)}px;top:${y - 17}px;font-size:34px;--d:${d + .5}s`); v.dataset.roll = ''; v.dataset.in = 'rise';
        el(f, 'p', 'at note', what, `left:1086px;top:${y - 14}px;width:424px;white-space:nowrap;--d:${d + .7}s`).dataset.in = 'left';
      });
    },
    // 5 สัปดาห์: ลำแสงยาวตามจำนวนงาน ส่วนสีเขียวคืองานของม่อน
    beams(f) {
      const W = R.round, K = 2.62, X = 356, lab = [['14 ถึง 20 พ.ย.', 'เอกสารภาษาอังกฤษ', 'เลข CP แยกตามศูนย์'], ['21 ถึง 27 พ.ย.', 'NET-ID Photo', 'แนบประวัติอบรมใน Flow'], ['28 พ.ย. ถึง 4 ธ.ค.', 'งานซ่อมของ ELMER', 'เว็บ elmer-int.com'], ['5 ถึง 11 ธ.ค.', 'รายงาน FTOC', 'ย้ายบัญชีพนักงาน'], ['12 ถึง 17 ธ.ค.', 'NET IT Hub', 'ลงทะเบียนหน้าห้อง']];
      W.weeks.forEach((n, k) => {
        const y = 292 + k * 108, m = W.mon[k], d = .7 + k * .16, hit = el(f, 'div', 'at hit', '', `left:${X - 10}px;top:${y - 34}px;width:${n * K + 20}px;height:68px`); tipOf(hit, lab[k][0], `${n} งาน ของม่อน ${m} งาน`);
        el(f, 'p', 'at cap', lab[k][0], `left:92px;top:${y - 17}px;--d:${d}s`).dataset.in = 'rise';
        el(f, 'i', 'beam mon', '', `left:${X}px;top:${y - 10}px;width:${m * K}px;--d:${d + .1}s`); el(f, 'i', 'beam', '', `left:${X + m * K + 5}px;top:${y - 10}px;width:${(n - m) * K - 5}px;--d:${d + .34}s`);
        if (m > 20) el(f, 'p', 'at note', `ม่อน ${m}`, `left:${X + 2}px;top:${y + 16}px;color:var(--ink2);--d:${d + .9}s`).dataset.in = 'rise';
        const v = el(f, 'div', 'at num', String(n), `left:${X + n * K + 26}px;top:${y - 34}px;font-size:56px;--d:${d + .5}s`); v.dataset.roll = ''; v.dataset.in = 'rise';
        el(f, 'p', 'at cap', lab[k].slice(1).join('<br>'), `left:1204px;top:${y - 29}px;width:310px;font-size:19px;margin:0;--d:${d + .7}s`).dataset.in = 'left';
      });
    },
    // อันดับบน Google: 1 เส้นคือ 1 หลักสูตร หยดลงมาหยุดตรงอันดับของตัวเอง
    ranks(s) {
      const top = 268, bot = 752, L = 214, Rr = 1494, mx = Math.log(34), Y = p => top + Math.log(Math.max(1, p)) / mx * (bot - top), list = R.seo.courses.filter(c => c.pos != null).sort((a, b) => a.pos - b.pos), step = (Rr - L) / list.length, X = i => L + (i + .5) * step, cut = Y(10);
      grad(s, 'dropA', [[0, '#3a86ff', 0], [.55, '#3a86ff', .55], [1, '#85CED1']], { x1: 0, x2: 0, y1: 0, y2: 1 }); grad(s, 'dropB', [[0, '#8a6bff', 0], [.6, '#b06bd8', .5], [1, '#ff7fb0']], { x1: 0, x2: 0, y1: 0, y2: 1 });
      svg(s, 'rect', { class: 'deep', x: L - 14, y: cut, width: Rr - L + 28, height: bot - cut + 8 });
      [1, 3, 5, 10, 20, 30].forEach(p => { svg(s, 'line', { class: p === 10 ? 'cut' : 'tick', x1: L - 14, x2: Rr + 14, y1: Y(p), y2: Y(p) }); svg(s, 'text', { class: 'axis', x: L - 30, y: Y(p) + 6, 'text-anchor': 'end' }, `อันดับ ${p}`); });
      svg(s, 'text', { class: 'axis', x: L, y: cut - 12 }, 'หน้าแรก'); svg(s, 'text', { class: 'axis', x: L, y: cut + 28 }, 'หน้า 2 เป็นต้นไป');
      const at = {}; list.forEach((c, i) => {
        const w = 3 + 14 * Math.sqrt(c.clicks / 565), x = X(i), y = Y(c.pos), off = c.pos > 10, g = svg(s, 'g', { class: 'drop hit', style: `--d:${(.6 + i * .022).toFixed(2)}s;--len:${(y - top).toFixed(0)}px` }); at[c.name] = { x, y, w };
        svg(g, 'rect', { x: x - step / 2, y: top, width: step, height: y - top + 8, fill: 'transparent' }); const b = svg(g, 'g', { class: 'fall' }); svg(b, 'rect', { x: x - w / 2 - 4, y: top, width: w + 8, height: y - top, rx: w / 2 + 4, fill: `url(#drop${off ? 'B' : 'A'})`, opacity: .22 }); svg(b, 'rect', { x: x - w / 2, y: top, width: w, height: y - top, rx: w / 2, fill: `url(#drop${off ? 'B' : 'A'})` }); svg(b, 'rect', { x: x - w / 2, y: y - Math.min(16, 6 + w), width: w, height: Math.min(16, 6 + w), rx: w / 2, fill: off ? '#ffe3ee' : '#eaffff' });
        tipOf(g, nameOf(c), `อันดับ ${c.pos}${c.prevPos ? ` (ช่วงก่อนหน้า ${c.prevPos})` : ''} คลิก ${fmt(c.clicks)} ครั้ง`);
      });
      const lab = (name, t, sub, x, y, anchor, from) => { const a = at[name]; const p = svg(s, 'path', { class: 'lead', pathLength: 1, d: `M${a.x} ${from ?? a.y + 8}L${a.x} ${y - 24}${x !== a.x && anchor !== 'middle' ? `L${x + (anchor === 'end' ? 8 : -8)} ${y - 10}` : ''}` }); const e = svg(s, 'text', { class: 'lab', x, y, 'text-anchor': anchor }); svg(e, 'tspan', {}, t); svg(e, 'tspan', { class: 's', x, dy: 23 }, sub); return p; };
      const c = n => list.find(k => k.name === n), u = c('forklift'), d = c('ดับเพลิงขั้นต้น'), el1 = 'ช่างไฟฟ้า ระดับ 1', lp = 'สถานที่ใช้ LPG';
      lab(el1, 'ช่างไฟฟ้า ระดับ 1', `จาก ${fmt(c(el1).prev)} เป็น ${fmt(c(el1).clicks)} คลิก`, at[el1].x, 664, 'middle'); lab(lp, 'สถานที่ใช้ LPG', `จาก ${fmt(c(lp).prev)} เหลือ ${fmt(c(lp).clicks)} คลิก`, at[lp].x, 664, 'middle');
      // สองหลักสูตรที่ขยับมากที่สุด
      const U = at.forklift, D = at['ดับเพลิงขั้นต้น']; svg(s, 'path', { class: 'move up', pathLength: 1, d: `M${U.x} ${Y(u.prevPos)}L${U.x} ${U.y + 14}` }); svg(s, 'path', { class: 'move up', pathLength: 1, d: `M${U.x - 7} ${U.y + 22}L${U.x} ${U.y + 12}L${U.x + 7} ${U.y + 22}` });
      const t1 = svg(s, 'text', { class: 'lab', x: U.x - 18, y: Y(u.prevPos) - 14, 'text-anchor': 'end' }); svg(t1, 'tspan', {}, 'รถยก'); svg(t1, 'tspan', { class: 's', x: U.x - 18, dy: 23 }, `จาก ${u.prevPos} ขึ้นมา ${u.pos}`);
      lab('ดับเพลิงขั้นต้น', 'ดับเพลิงขั้นต้น', `จาก ${d.prevPos} ลงไป ${d.pos}`, D.x, 784, 'middle');
    },
    // ยอดทั้งปีเป็นหลอดนีออน
    tube(s) { grad(s, 'tubeG', [[0, '#85f0ef'], [.5, '#5aa6ff'], [1, '#b08bff']], { gradientUnits: 'userSpaceOnUse', x1: 120, x2: 1480, y1: 0, y2: 0 }); ['halo', 'glow', 'core'].forEach(c => svg(s, 'text', { class: c, x: 800, y: 590, 'text-anchor': 'middle', stroke: 'url(#tubeG)' }, fmt(N))); },
    // งานแยกตามระบบ: ผังชิป พื้นที่ช่องเท่ากับสัดส่วนงาน
    chip(f) {
      const X0 = 90, Y0 = 240, TW = 1420, TH = 560, g = 12, u = TW * TH / R.year.commits, by = Object.fromEntries(R.systems.map(m => [m.name, m])), put = [];
      const w1 = by.ERP.n * u / TH, w2 = by.ELMER.n * u / TH; put.push(['ERP', 0, 0, w1, TH], ['ELMER', w1, 0, w2, TH]); const x = w1 + w2, w = TW - x, r1 = ['NETMER-Flow', 'CP PASSPORT', 'NET-ID Photo'], s1 = r1.reduce((a, n) => a + by[n].n, 0), h1 = s1 * u / w; let cx = x; r1.forEach(n => { const a = by[n].n * u / h1; put.push([n, cx, 0, a, h1]); cx += a; });
      const h2 = TH - h1; cx = x;['NET Safety Hero', 'NET IT Hub'].forEach(n => { const a = by[n].n * u / h2; put.push([n, cx, h1, a, h2]); cx += a; }); const a = by['ระบบอื่น'].n * u / h2; put.push(['ระบบอื่น', cx, h1, a, h2]); cx += a; const b = TW - cx, hd = by['Document Flow'].n * u / b; put.push(['Document Flow', cx, h1, b, hd], ['Online Inspector', cx, h1 + hd, b, h2 - hd]);
      put.forEach(([n, l, t, ww, hh], i) => {
        const m = by[n], big = i < 2, e = el(f, 'div', 'die hit' + (big ? ' big' : '') + (hh < 170 ? ' low' : ''), '', `left:${(X0 + l + g / 2).toFixed(1)}px;top:${(Y0 + t + g / 2).toFixed(1)}px;width:${(ww - g).toFixed(1)}px;height:${(hh - g).toFixed(1)}px;--d:${(.5 + i * .1).toFixed(2)}s`);
        if (m.mon) { el(e, 'div', 'part', '', `height:${(m.mon / m.n * 100).toFixed(1)}%`); el(e, 'p', 'who', `ม่อน ${fmt(m.mon)}`, `bottom:22px`); }
        el(e, 'div', 'pins'); const box = el(e, 'div', 'tx'); el(box, 'div', 'num', fmt(m.n)).dataset.roll = ''; el(box, 'p', 'cap', n); tipOf(e, n, `${fmt(m.n)} งาน${m.mon ? ` ของม่อน ${fmt(m.mon)} งาน` : ''}`);
      });
    },
    // งานรายเดือน: เส้นกราฟเรืองแสง
    months(s) {
      const c = curve(monthPts), d = path(c); grad(s, 'mFill', [[0, '#85CED1', .38], [1, '#3a86ff', 0]], { x1: 0, x2: 0, y1: 0, y2: 1 }); grad(s, 'mLine', [[0, '#5aa6ff'], [.6, '#85CED1'], [1, '#d9ffff']], { gradientUnits: 'userSpaceOnUse', x1: M.x(0), x2: M.x(11), y1: 0, y2: 0 });
      svg(s, 'line', { class: 'tick', x1: 90, x2: 1510, y1: M.base, y2: M.base }); svg(s, 'path', { class: 'area', d: `${d}L${M.x(11)} ${M.base}L${M.x(0)} ${M.base}Z`, fill: 'url(#mFill)' });
      monthPts.forEach(([x, y], k) => svg(s, 'line', { class: 'stem', x1: x, x2: x, y1: M.base, y2: y, pathLength: 1, style: `--d:${(.7 + k * .09).toFixed(2)}s` }));
      ['halo', 'glow', 'core'].forEach(k => svg(s, 'path', { class: k, d, pathLength: 1, stroke: 'url(#mLine)' }));
      R.commits.forEach((m, k) => { const [x, y] = monthPts[k], g = svg(s, 'g', { class: 'node hit', style: `--d:${(.8 + k * .12).toFixed(2)}s` }); svg(g, 'rect', { x: x - 58, y: 280, width: 116, height: M.base - 280, fill: 'transparent' }); svg(g, 'circle', { cx: x, cy: y, r: 6.5 }); svg(g, 'text', { x, y: y - 20, 'text-anchor': 'middle' }, fmt(m.n)); tipOf(g, m.m, `${fmt(m.n)} งาน`); });
    },
    // ทรัพย์สิน IT: บาร์โค้ดทีละหมวด
    assets(s) {
      const X = 1004, P = 10.6, Y = 282, RH = 56, B = 36, wide = [6.6, 3.6, 5, 3, 7, 4.2, 3.2, 5.8], run = 39 * P; grad(s, 'barG', [[0, '#f1ffff'], [.35, '#85CED1'], [1, '#3a86ff']], { x1: 0, x2: 0, y1: 0, y2: 1 });
      R.assets.groups.forEach(([name, n, ok], k) => {
        const y = Y + k * RH, g = svg(s, 'g', { class: 'row hit', style: `--d:${(.9 + k * .07).toFixed(2)}s` }); svg(g, 'rect', { x: 822, y: y - 8, width: 690, height: RH, fill: 'transparent' });
        svg(g, 'text', { x: 822, y: y + 25 }, name); for (let i = 0; i < n; i++) { const a = { x: (X + i * P).toFixed(1), y, width: wide[(i * 5 + k * 3) % 8], height: B, rx: 1 }; svg(g, 'rect', { ...a, class: 'off' }); if (i < ok) svg(g, 'rect', { ...a, class: 'lit', style: `--t:${(1.7 + i * P / run * 1.68).toFixed(2)}s` }); }
        const t = svg(g, 'text', { class: 'n', x: 1512, y: y + 26, 'text-anchor': 'end' }, String(ok)); svg(t, 'tspan', { dx: 6 }, `จาก ${n}`); tipOf(g, name, `${n} รายการ จด S/N แล้ว ${ok}`);
      });
      const l = svg(s, 'g', { class: 'laser', style: `--run:${run}px` });['g', 'c'].forEach(c => svg(l, 'line', { class: c, x1: X, x2: X, y1: Y - 14, y2: Y + 9 * RH - 8 }));
    },
    // ขั้นตอนบนเส้นเดียว
    steps(s) { const x = s.dataset.x.split(',').map(Number), y = 760; svg(s, 'path', { d: `M${x[0]} ${y}L${x[x.length - 1]} ${y}`, pathLength: 1 }); x.forEach((v, i) => { const last = i === x.length - 1, d = `--d:${(1.1 + i * .6).toFixed(1)}s`; svg(s, 'circle', { class: last ? 'set' : '', cx: v, cy: y, r: 10, style: d }); }); },
    ribbon(f) { const p = f.dataset.v.split(',').map(Number), t = p.reduce((a, b) => a + b); HEX.forEach((c, i) => el(f, 'i', '', '', `flex:${p[i] / t};background:${c};--c:${c};--d:${1 + i * .14}s`)); },
    arc(s) { const d = path(Array.from({ length: 81 }, (_, i) => arcAt(i / 80))); ['halo', 'core'].forEach(c => svg(s, 'path', { class: c, d, pathLength: 1 })); s.dataset.u.split(',').forEach((u, i) => { const [x, y] = arcAt(+u); svg(s, 'circle', { cx: x, cy: y, r: 10, style: `--d:${(.6 + i * .35).toFixed(2)}s` }); }); },
  };
  window.Charts = Charts;

  // ตารางของแต่ละกราฟ
  const tr = (a, t = 'td') => '<tr>' + a.map(x => `<${t}>${x}</${t}>`).join('') + '</tr>', table = (h, r) => `<table><thead>${tr(h, 'th')}</thead><tbody>${r.map(x => tr(x)).join('')}</tbody></table>`;
  window.Sheets = {
    costs: () => ['ค่าใช้จ่าย IT ปี 2569', table(['หมวด', 'บาท', 'มีอะไรบ้าง'], [...R.costs.groups.map(g => [g[0], fmt(g[1]), g[2]]), ['รวม', fmt(R.costs.total), `ประมาณการ ณ ${R.costs.asOf} ปัดเป็นหลักพัน รวม VAT`]]).replace('<table>', '<table class="words">')],
    clicks: () => ['คลิกจาก Google รายเดือน', table(['เดือน', 'คลิก', 'ครั้งที่แสดง', 'จำนวนวัน'], R.seo.monthly.map(m => [m.m, fmt(m.clicks), fmt(m.impr), m.days]))],
    ranks: () => ['อันดับของแต่ละหลักสูตร', table(['หลักสูตร', 'อันดับ', 'อันดับก่อนหน้า', 'คลิก', 'คลิกก่อนหน้า'], [...R.seo.courses].sort((a, b) => b.clicks - a.clicks).map(c => [nameOf(c), c.pos.toFixed(1), c.prevPos == null ? '' : c.prevPos.toFixed(1), fmt(c.clicks), fmt(c.prev)]))],
  };
})();
