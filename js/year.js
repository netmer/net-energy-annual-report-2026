// ============================================================
// ข้ามปี: โอบอ้อมยกเลข 6 ออก แล้ววางเลข 7 แทน พื้นเปลี่ยนเป็นสีฟ้าน้ำตอนเลข 7 ลงพื้น
// ทุกท่าคิดจากเวลา t ตัวเดียว (วินาที) ขาวาดใหม่ทุกเฟรม เท้าจึงไม่ลื่นไปกับพื้น
// ============================================================
(function () {
  const W = 1600, H = 900, DIR = 'assets/year/', FLOOR = 764, K = .58, DH = 330, HOME = 1382, OUT = 1800;
  // ตำแหน่งชิ้นส่วนในแผ่นภาพ: [x, y, กว้าง, สูง, เยื้องจากจุดยืน x, y, ขนาด]
  const PART = { walk: [0, 715, 312, 428, -147, -608, 1], far: [1278, 715, 106, 82, -149, -288, 1], near: [1160, 715, 114, 134, 43, -284, 1], left: [316, 715, 340, 428, -149, -608, 1], right: [660, 715, 344, 428, -189, -608, 1], grab: [1059, 0, 384, 503, -252, -493, 1], strain: [708, 0, 347, 616, -174, -608, 1], cheer: [0, 0, 383, 711, -168.1, -619.5, .88], wave: [387, 0, 317, 711, -140.8, -619.5, .88], hand: [1008, 715, 148, 171, 73, -461.1, .88], shoe: [1388, 715, 112, 56, -77, -51, 1] };
  const SLOT = [347, 610, 874, 1136], AT = { in: .75, grab: 2.2, lift: 2.95, hold: 3.18, caught: 3.52, off: 4.15, back: 5.5, dip: 6.9, toss: 7.12, land: 7.7, wave: 9.25 }, END = 10.5;
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, seg = (t, a, b) => clamp((t - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3), mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const spring = (t, f = 17, d = 6) => t < 0 ? 0 : Math.exp(-d * t) * Math.cos(f * t);   // เด้งแล้วค่อย ๆ นิ่ง
  let cv, g, box, pics = {}, t = 0, last = 0, raf = 0, turned = false, still = false, onLand = () => {}, drops = [];

  const load = n => new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(r, r); i.onerror = r; i.src = `${DIR}${n}.webp`; pics[n] = i; });
  const part = n => { const p = PART[n], s = p[6]; g.drawImage(pics.obaom, p[0], p[1], p[2], p[3], p[4], p[5], p[2] * s, p[3] * s); };
  const turn = (n, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); part(n); g.restore(); };

  function shadow(x, w, a) { if (a <= 0) return; g.save(); g.translate(x, FLOOR + 5); g.scale(1, .1); const q = g.createRadialGradient(0, 0, 0, 0, 0, w), c = turned ? '15,92,104' : '2,6,30'; q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.55, `rgba(${c},${a * .5})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-w, -w, w * 2, w * 2); g.restore(); }
  // ตัวเลข: ยึดที่ฐาน ย่อยืดได้ เอียงได้
  function digit(k, x, base, o = {}) {
    const im = pics[k], h = DH, w = im.width / im.height * h; g.save(); g.globalAlpha = o.a == null ? 1 : o.a; g.translate(x, base); if (o.rot) { const c = o.mid ? -h / 2 : 0; g.translate(0, c); g.rotate(o.rot); g.translate(0, -c); } g.scale(o.sx || 1, o.sy || 1); g.drawImage(im, -w / 2, -h, w, h);
    if (o.over && o.over[1] > 0) { const y = -h * o.over[1] * 1.04, a = 9 * Math.sin(Math.PI * o.over[1]), f = t * 9; g.beginPath(); g.moveTo(-w, 10); for (let i = -10; i <= 10; i++) g.lineTo(i * w / 18, y + a * Math.sin(i * .75 + f)); g.lineTo(w, 10); g.closePath(); g.clip(); g.drawImage(pics[o.over[0]], -w / 2, -h, w, h); } g.restore();
  }

  // ---------- ขา: สองข้อต่อ ปลายเท้าแตะพื้นแล้วอยู่กับที่จนยกขึ้น
  const S = 60, STANCE = .56, CYCLE = 2 * S / STANCE * K;   // ระยะที่เดินได้ต่อหนึ่งรอบก้าว
  function foot(p, amp) {
    p = (p % 1 + 1) % 1; if (p < STANCE) { const u = p / STANCE; return { x: -(S - 2 * S * u) * amp, y: 0, r: (.26 * (1 - seg(u, 0, .2)) - .5 * Math.pow(seg(u, .68, 1), 1.6)) * amp }; }
    const u = (p - STANCE) / (1 - STANCE), e = .5 - Math.cos(Math.PI * u) / 2; return { x: -(-S + 2 * S * e) * amp, y: -32 * Math.sin(Math.PI * u) * amp, r: mix(-.5, .26, Math.min(1, e * 1.15)) * amp };
  }
  function leg(hx, hy, f, far) {
    const tip = f.r < 0, px = tip ? -62 : 24, c = Math.cos(f.r), s = Math.sin(f.r), at = (x, y) => [f.x + px + (x - px) * c - y * s, f.y + (x - px) * s + y * c];   // เขย่งหมุนที่ปลายเท้า แตะส้นหมุนที่ส้น
    const A = at(-4, -44), dx = A[0] - hx, dy = A[1] - hy, d = Math.min(159, Math.hypot(dx, dy)), a = Math.atan2(dy, dx) + Math.acos(Math.min(1, d / 2 / 80)), kx = hx + Math.cos(a) * 80, ky = hy + Math.sin(a) * 80;
    g.save(); g.translate(f.x + px, f.y); g.rotate(f.r); g.translate(-px, 0); part('shoe'); g.restore();
    const L = [], R = [], cx = 2 * kx - (hx + A[0]) / 2, cy = 2 * ky - (hy + A[1]) / 2, n = 12; let shin;
    for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, x = v * v * hx + 2 * u * v * mix(kx, cx, .62) + u * u * A[0], y = v * v * hy + 2 * u * v * mix(ky, cy, .62) + u * u * A[1], tx = 2 * v * (kx - hx) + 2 * u * (A[0] - kx), ty = 2 * v * (ky - hy) + 2 * u * (A[1] - ky), l = Math.hypot(tx, ty) || 1, w = 35 - 8 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 4 * u * u; L.push([x + ty / l * w, y - tx / l * w]); R.push([x - ty / l * w, y + tx / l * w]); shin = [tx / l, ty / l]; }
    const line = p => p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])), path = () => { g.beginPath(); line(L); g.quadraticCurveTo(A[0] + shin[0] * 13, A[1] + shin[1] * 13, ...R[n]); [...R].reverse().forEach(q => g.lineTo(q[0], q[1])); g.closePath(); };
    g.lineJoin = 'round'; path(); g.fillStyle = far ? '#1d2c4c' : '#2c4168'; g.fill(); g.save(); g.clip();
    g.lineWidth = 24; g.strokeStyle = far ? '#16223d' : '#22345a'; g.beginPath(); line(R); g.stroke(); if (!far) { g.lineWidth = 11; g.strokeStyle = '#4a6596'; g.beginPath(); line(L); g.stroke(); }
    const m = [(L[10][0] + R[10][0]) / 2, (L[10][1] + R[10][1]) / 2]; g.lineWidth = 2.6; g.strokeStyle = '#101a33'; g.beginPath(); g.moveTo(...L[10]); g.quadraticCurveTo(m[0] + shin[0] * 9, m[1] + shin[1] * 9, ...R[10]); g.stroke(); g.restore();
    path(); g.lineWidth = 5; g.strokeStyle = '#0c1226'; g.stroke();
  }

  // ---------- ตัวหุ่น
  function puppet(x, o) {
    const k = K; shadow(x, 128 * (1 - Math.min(.45, (o.up || 0) / 200)), .5 * (1 - Math.min(.6, (o.up || 0) / 130)));
    g.save(); g.translate(x, FLOOR - (o.up || 0)); g.rotate(o.rot || 0); g.scale(k * (o.sx || 1), k * (o.sy || 1));
    if (o.walk != null) {
      const p = o.walk, amp = o.amp == null ? 1 : o.amp, flip = o.pose === 'right', bob = -5 * Math.abs(Math.sin(TAU * p)) * amp, lean = .022 * Math.sin(TAU * p) * amp, hy = -198 + bob;
      const arm = Math.sin(TAU * (p + .1)) * .3 * amp; g.save(); g.translate(0, bob); g.rotate(lean); if (o.pose === 'walk') turn('far', -55, -258, arm * .8); g.restore();
      g.save(); if (flip) g.scale(-1, 1); leg(7, hy, foot(p + .5, amp), true); leg(-3, hy, foot(p, amp), false); g.restore();
      g.translate(0, bob); g.rotate(lean); if (o.pose === 'walk') turn('near', 66, -264, arm); part(o.pose);
    } else { if (o.pose === 'wave') { part('wave'); turn('hand', 86, -334, o.hand || 0); } else part(o.pose); }
    g.restore();
  }
  // ระยะเดินตามเวลา: ออกตัวนุ่ม หยุดนุ่ม ตรงกลางเร็วคงที่
  const glide = (u, a, b) => { const v = 1 / (1 - a / 2 - b / 2); return u < a ? v * u * u / (2 * a) : u > 1 - b ? 1 - v * (1 - u) * (1 - u) / (2 * b) : v * (u - a / 2); };
  const PALM = FLOOR - 596 * K;   // ฝ่ามือตอนชูแขน

  function splash(s) {
    for (const d of drops) { const u = s / d.life; if (u <= 0 || u >= 1) continue; const x = d.x + d.vx * s, vy = d.vy + 1150 * s, y = FLOOR - 4 + d.vy * s + 575 * s * s; if (y > FLOOR + 30) continue; g.save(); g.translate(x, y); g.rotate(Math.atan2(vy, d.vx)); g.globalAlpha = Math.min(1, (1 - u) * 2.4); const r = d.r; g.fillStyle = d.c; g.beginPath(); g.moveTo(-r * 2.6, 0); g.quadraticCurveTo(-r * .6, -r * .9, 0, -r); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r * .6, r * .9, -r * 2.6, 0); g.fill(); g.restore(); }
    for (const [d, w] of [[0, 4], [.16, 3], [.34, 2]]) { const u = (s - d) / 1.5; if (u <= 0 || u >= 1) continue; const e = out(u); g.globalAlpha = (1 - u) * .85; g.strokeStyle = '#fff'; g.lineWidth = w * (1 - u * .6); g.beginPath(); g.ellipse(SLOT[3], FLOOR + 4, 110 + 560 * e, 13 + 62 * e, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  }

  function draw() {
    const s = cv.width / W; g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; const L = t - AT.land;
    // แสงบนพื้นเวที
    g.save(); g.translate(760, FLOOR + 8); g.scale(1, .085); const q = g.createRadialGradient(0, 0, 0, 0, 0, 760), w = clamp(L * 1.4 + .2), f = clamp(t * 1.6); q.addColorStop(0, `rgba(133,232,240,${.34 * f * (1 - w)})`); q.addColorStop(1, 'rgba(133,232,240,0)'); g.fillStyle = q; g.fillRect(-760, -760, 1520, 1520); g.restore();

    // เลข 2 0 2 อยู่กับที่ เอนมองตามตอนเลข 6 ถูกยก และกระโดดต่อกันตอนเลข 7 มาแทน
    [0, 1, 2].forEach(i => {
      const u = seg(t, .05 + i * .1, .8 + i * .1), j = seg(L, .07 + (2 - i) * .1, .55 + (2 - i) * .1), hop = Math.sin(Math.PI * j) * 30, sq = j > 0 ? spring(L - .55 - (2 - i) * .1) * (L > .55 + (2 - i) * .1 ? -.06 : 0) : 0, look = i === 2 ? .05 * (io(seg(t, AT.lift + .05, AT.lift + .5)) - io(seg(t, AT.off + .1, AT.off + .9))) - .05 * Math.sin(Math.PI * seg(t, AT.toss - .05, AT.land + .1)) : 0;
      shadow(SLOT[i], 165, .5 * u * (1 - hop / 60)); digit(i === 1 ? '0b' : '2b', SLOT[i], FLOOR + 54 * (1 - out(u)) - hop, { a: clamp(u * 1.8), rot: look, sy: 1 + sq, sx: 1 - sq * .7, over: L > 0 ? [i === 1 ? '0w' : '2w', io(seg(L, .2 + (2 - i) * .2, 1 + (2 - i) * .2))] : null });
    });

    // โอบอ้อม
    let x = null, o = null, phase = 0, carry = null;
    if (t >= AT.in && t < AT.grab) { const u = seg(t, AT.in, AT.grab), e = glide(u, .02, .3), dist = (OUT - HOME) * e; x = OUT - dist; phase = (dist - (OUT - HOME)) / CYCLE; o = { pose: 'walk', walk: phase, amp: 1 - .75 * io(seg(u, .8, 1)) }; }
    else if (t >= AT.grab && t < AT.hold) { const k = t - AT.grab, pull = seg(t, AT.grab + .18, AT.lift), up = io(seg(t, AT.lift, AT.hold)); x = HOME - 10 * out(seg(k, 0, .16)); o = { pose: 'grab', sy: 1 - .08 * spring(k, 20, 9) + .2 * up, sx: 1 + .05 * spring(k, 20, 9) - .1 * up, rot: .022 * Math.sin(k * 30) * Math.sin(Math.PI * pull) }; }
    else if (t >= AT.hold && t < AT.off) { const k = t - AT.caught, hold = Math.sin(Math.PI * seg(t, AT.caught, AT.off)), w = k < 0 ? .05 * Math.sin(Math.PI / 2 * seg(t, AT.hold, AT.hold + .16)) : mix(.05, -.11, out(seg(k, 0, .13))) + .11 * io(seg(k, .13, .42)); x = HOME; o = { pose: 'strain', sy: 1 + w, sx: 1 - w * .6, rot: .016 * Math.sin(k * 34) * hold }; }
    else if (t >= AT.off && t < AT.off + 1.25) { const u = seg(t, AT.off, AT.off + 1.25), dist = (OUT - HOME) * glide(u, .3, .02); x = HOME + dist; phase = dist / CYCLE; o = { pose: 'right', walk: phase, amp: .25 + .75 * io(seg(u, 0, .22)) }; }
    else if (t >= AT.back && t < AT.dip) { const u = seg(t, AT.back, AT.dip), dist = (OUT - HOME) * glide(u, .02, .3); x = OUT - dist; phase = (dist - (OUT - HOME)) / CYCLE; o = { pose: 'left', walk: phase, amp: 1 - .75 * io(seg(u, .8, 1)) }; }
    else if (t >= AT.dip && t < AT.land - .08) { const k = seg(t, AT.dip, AT.toss), r = t - AT.toss; x = HOME; const sy = r < 0 ? 1 - .13 * Math.sin(Math.PI / 2 * out(k)) : 1 + mix(-.13, .09, out(seg(r, 0, .12))) - .09 * io(seg(r, .14, .45)); o = { pose: 'strain', sy, sx: 2 - sy - (1 - sy) * .35 }; }
    else if (t >= AT.land - .08 && t < AT.wave) { const r = t - AT.land + .08, hop = (a, b, h) => { const u = seg(r, a, b); return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; }, up = hop(.1, .62, 92) + hop(.76, 1.18, 56), land = r > .62 && r < .76 ? Math.sin(Math.PI * seg(r, .62, .76)) : r > 1.18 ? Math.exp(-(r - 1.18) * 9) * Math.cos((r - 1.18) * 16) * .8 : r < .1 ? Math.sin(Math.PI * seg(r, 0, .1)) * .7 : 0; x = HOME; o = { pose: 'cheer', up, sy: 1 - .1 * land + (up ? .03 : 0), sx: 1 + .07 * land - (up ? .02 : 0), rot: .05 * Math.sin(Math.PI * seg(r, .1, .62)) - .05 * Math.sin(Math.PI * seg(r, .76, 1.18)) }; }
    else if (t >= AT.wave) { const r = t - AT.wave, c = r % 4.6, on = Math.sin(Math.PI * seg(c, 0, 2.7)); x = HOME; o = { pose: 'wave', sy: 1 - .05 * spring(r, 16, 8) + .006 * Math.sin(r * 2.4), sx: 1 + .04 * spring(r, 16, 8), rot: .012 * Math.sin(r * 2.4), hand: -.02 + Math.pow(on, .6) * .2 * Math.sin(c * 9.3) }; }

    const palm = () => ({ y: PALM + (o && o.walk != null ? -5 * K * Math.abs(Math.sin(TAU * (phase - .06))) * (o.amp || 1) : 0) + (o ? (1 - (o.sy || 1)) * 596 * K : 0), rot: o && o.walk != null ? .038 * Math.sin(TAU * phase - 1) * (o.amp || 1) : 0 });
    // เลข 6: ขยับ โดนยก วางบนฝ่ามือ แล้วเดินออกไปด้วยกัน
    if (t < AT.off + 1.25) {
      const u = seg(t, .35, 1.1), e = seg(t, AT.lift, AT.caught), c = palm(), bx = e > 0 ? x : SLOT[3], k = t - AT.grab - .18, tug = t > AT.grab && t < AT.lift ? Math.sin(Math.PI * seg(t, AT.grab + .18, AT.lift)) : 0, v = 1 - e;
      const px = v * v * SLOT[3] + 2 * v * e * (SLOT[3] + 60) + e * e * bx, py = v * v * FLOOR + 2 * v * e * (c.y - 121) + e * e * c.y, wob = t > AT.caught ? .085 * Math.sin((t - AT.caught) * 11) * Math.exp(-(t - AT.caught) * 3) : 0;
      shadow(px, 165 * (1 - .3 * e), .5 * u * (1 - .75 * e)); digit('6b', px, py + 54 * (1 - out(u)) - tug * 7 * Math.abs(Math.sin(k * 15)), { a: clamp(u * 1.8), rot: tug * .035 * Math.sin(k * 30) + Math.sin(Math.PI * e) * .14 + wob + (t > AT.off ? c.rot : 0) });
    }
    // เลข 7: เดินเข้ามาบนฝ่ามือ โยนลงช่อง
    if (t >= AT.back) {
      const e = seg(t, AT.toss, AT.land), c = palm(); if (e < 1) { const v = 1 - e, y0 = PALM - 14, px = mix(x, SLOT[3], io(e) * .45 + e * .55), py = e > 0 ? v * v * y0 + 2 * v * e * (y0 - 70) + e * e * FLOOR : c.y; shadow(px, 125 + 40 * e, .12 + .38 * e); digit('7w', px, py, { rot: e > 0 ? -.3 * Math.sin(Math.PI * e) : c.rot, mid: e > 0 }); }
      else { const q = spring(L, 17, 5.5); shadow(SLOT[3], 165, .5); digit('7w', SLOT[3], FLOOR, { sy: 1 - .17 * q, sx: 1 + .11 * q }); }
    }
    if (o) puppet(x, o); if (L > 0 && L < 2.4) splash(L);
  }

  function land(quick) { turned = true; box.classList.add('new'); onLand(quick, SLOT[3], FLOOR - 120); }
  function size() { if (!cv) return; const s = Math.min(innerWidth / W, innerHeight / H) * Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function frame(ms) { raf = requestAnimationFrame(frame); t += Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms; if (!turned && t >= AT.land) land(false); draw(); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function run(from) { stop(); size(); t = from; turned = from >= AT.land; box.classList.toggle('new', turned); draw(); if (!still) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  window.Year = {
    async init(o) { box = o.box; cv = box.querySelector('canvas'); g = cv.getContext('2d'); still = o.still; onLand = o.land; let n = 5; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647; drops = Array.from({ length: 22 }, (_, i) => { const side = i % 2 ? 1 : -1, a = rnd(); return { x: SLOT[3] + side * (30 + rnd() * 80), vx: side * (90 + a * 330), vy: -(330 + rnd() * 360), r: 3.5 + rnd() * 5, life: .85 + rnd() * .5, c: i % 3 ? '#ffffff' : '#e3fafb' }; }); addEventListener('resize', () => { size(); if (!raf && t) draw(); }); await Promise.all(['obaom', '2b', '0b', '6b', '2w', '0w', '7w'].map(load)); },
    play: () => run(0), end: () => run(END), stop, warm() { size(); for (const v of [.9, 1.5, 2.5, 3.4, 4.6, 6.2, 7.4, 8, 10]) { t = v; draw(); } t = 0; },
    seek(v) { stop(); size(); t = v; turned = v >= AT.land; draw(); }, AT, END
  };
})();
