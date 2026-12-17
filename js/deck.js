// ============================================================
// ควบคุมสไลด์: กล้องบินก่อน แล้วตัวหนังสือ หมุด ตัวเลข ทยอยเข้าทีละชิ้น
// ปุ่ม: ← → เลื่อน  M สารบัญ  F เต็มจอ  Esc ปิดแผงหรือภาพขยาย  กดที่ภาพหน้าจอเพื่อขยาย   ลิงก์ตรง index.html#5   ภาพนิ่ง ?static=1
// ============================================================
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, stage = $('#stage'), slides = $$('.slide'), NS = 'http://www.w3.org/2000/svg';
  const still = /[?&]static=1/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) html.classList.add('still');
  let cur = -1, scale = 1, timer = 0;

  const fit = () => { scale = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.setProperty('--s', scale.toFixed(5)); if (City.ready && fit.ok) City.resize(); };
  addEventListener('resize', () => { fit(); if (still) City.paint(); }); fit();

  // ---------- เตรียมแต่ละสไลด์
  const words = window.Intl && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
  function splitWords(h) {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) { const f = document.createDocumentFragment(); (words ? [...words.segment(n.data)].map(s => s.segment) : n.data.split(/(\s+)/)).forEach(t => { if (!t) return; if (!t.trim()) { f.append(' '); return; } const w = document.createElement('span'), i = document.createElement('i'); w.className = 'w'; i.textContent = t; w.append(i); f.append(w); }); n.replaceWith(f); }
      else if (n.nodeType === 1) walk(n);
    }); h.setAttribute('aria-label', h.textContent); walk(h);
  }
  function odometer(e) {
    const t = e.textContent.trim(), n = (t.match(/\d/g) || []).length; let k = 0; e.setAttribute('aria-label', t); e.textContent = '';
    for (const ch of t) { if (!/\d/.test(ch)) { e.append(ch); continue; } const b = document.createElement('b'), u = document.createElement('u'), i = document.createElement('i'); u.textContent = ch; const turns = 1 + Math.min(2, k), end = turns * 10 + +ch; let s = ''; for (let d = 0; d <= end; d++) s += `<s>${d % 10}</s>`; i.innerHTML = s; i.style.setProperty('--to', `${-end * 1.16}em`); i.style.setProperty('--dd', (k * .09).toFixed(2)); b.append(u, i); e.append(b); k++; }
    e.classList.add('odo');
  }
  const specOf = s => ({ art: s.dataset.art || 'city', x: +s.dataset.x || 800, y: +s.dataset.y || 450, w: +s.dataset.w || 1536, dim: s.dataset.dim == null ? 1 : +s.dataset.dim });
  function leads(s) {
    const pins = $$('.pin', s); if (!pins.length) return; const g = document.createElementNS(NS, 'svg'); g.setAttribute('class', 'leads'); const spec = specOf(s);
    pins.forEach((p, i) => {
      const [lx, ly] = p.dataset.l.split(',').map(Number); p.style.left = lx + 'px'; p.style.top = ly + 'px'; const d = `calc(var(--land) + ${(i * .16).toFixed(2)}s)`;
      if (p.dataset.p) {
        const [x, y] = City.pointOnStage(spec, ...p.dataset.p.split(',').map(Number)), side = p.classList.contains('r') ? 1 : p.classList.contains('l') ? -1 : 0, ex = side ? lx - side * Math.min(46, Math.abs(lx - x) * .6) : lx, ey = side ? ly : ly + (p.classList.contains('t') ? 1 : -1) * Math.min(26, Math.abs(ly - y) * .5);
        const path = document.createElementNS(NS, 'path'); path.setAttribute('pathLength', 1); path.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${lx} ${ly}`); path.style.setProperty('--d', d);
        for (const c of ['ring', 'core']) { const o = document.createElementNS(NS, 'circle'); o.setAttribute('cx', x.toFixed(1)); o.setAttribute('cy', y.toFixed(1)); o.setAttribute('r', c === 'ring' ? 8 : 5); o.setAttribute('class', c); o.style.setProperty('--d', d); g.append(o); } g.prepend(path);
      }
      const box = p.firstElementChild; [...box.children].forEach((c, k) => { if (!c.dataset.in) c.dataset.in = p.classList.contains('l') ? 'wipel' : p.classList.contains('r') ? 'wipe' : 'rise'; c.style.setProperty('--d', `calc(var(--land) + ${(i * .16 + .4 + k * .12).toFixed(2)}s)`); });
    }); s.prepend(g);
  }
  function prepare() {
    $$('[data-icon]').forEach(e => { e.innerHTML = NetIcons.svg(e.dataset.icon); });
    $$('[data-chart]').forEach(f => { try { Charts[f.dataset.chart](f); } catch (e) { console.error('chart', f.dataset.chart, e); } });
    $$('.num[data-roll], [data-n]').forEach(odometer); $$('h1,h2').forEach(splitWords); slides.forEach(leads);
    slides.forEach(s => {
      $$('.at.num', s).forEach(e => { if (!e.dataset.in) e.dataset.in = 'rise'; });
      $$('.w > i', s).forEach((w, i) => { w.style.setProperty('--d', `${(.28 + i * .055).toFixed(2)}s`); w.style.setProperty('--x', `${(i * .018).toFixed(2)}s`); });
      let k = 0; $$('[data-in]', s).forEach(e => { if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', e.dataset.d ? `${e.dataset.d}s` : `${(.55 + k * .11).toFixed(2)}s`); e.style.setProperty('--x', `${(k++ % 8 * .025).toFixed(2)}s`); });
      $$('.odo', s).forEach(o => { const h = o.closest('[data-in]'), b = o.dataset.d ? `${o.dataset.d}s` : h ? h.style.getPropertyValue('--d') : '.6s'; $$('b > i', o).forEach(i => i.style.setProperty('--d', `calc(var(--hold, 0s) + ${b} + ${i.style.getPropertyValue('--dd')}s)`)); });
    });
  }

  // ---------- เปลี่ยนสไลด์
  const chapters = $$('#chapters button'), road = $('#road i'), num = $('#now');
  function go(i, instant) {
    i = Math.max(0, Math.min(slides.length - 1, i)); if (i === cur) return; const old = slides[cur], s = slides[i], quick = still || instant, fresh = s.id === 'newyear' && !quick && i > cur; cur = i;   // หน้าข้ามปี: มาจากหน้าก่อนให้เล่น ย้อนกลับมาให้เห็นตอนจบเลย
    slides.forEach(x => { if (x !== old) x.classList.remove('off'); }); if (old) { old.classList.remove('on', 'go'); if (!quick) { old.classList.add('off'); setTimeout(() => old.classList.remove('off'), 560); } }
    const dur = City.fly(specOf(s), quick), tone = s.id === 'newyear' ? (fresh ? 'dusk' : 'dawn') : s.dataset.tone || 'dusk', turned = html.dataset.tone !== tone; html.dataset.tone = tone; City.tone(tone === 'dawn', quick); s.style.setProperty('--hold', turned && !quick ? '1.25s' : '0s'); stage.dataset.veil = s.dataset.veil || ''; City.lamp(tone === 'dawn' ? 0 : 1); City.hush('hush' in s.dataset ? 1 : 0);
    if (s.id === 'newyear') fresh ? Year.play() : Year.end(); else Year.stop();
    s.style.setProperty('--land', quick ? '0s' : `${Math.max(.5, dur / 1000 * .84).toFixed(2)}s`);
    clearTimeout(timer); s.classList.add('on'); const show = () => { if (slides[cur] === s) s.classList.add('go'); };
    if (quick) { City.setForm(Forms.get(s.dataset.form), true); City.setFlow(Flows.get(s.dataset.flow), 0); show(); City.paint(); } else { void s.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(show)); City.setFlow(Flows.get(s.dataset.flow), 2600); const f = Forms.get(s.dataset.form); timer = setTimeout(() => City.setForm(f, false), f ? 260 : 0); }
    const ch = +s.dataset.ch || 0; chapters.forEach((b, k) => b.classList.toggle('on', k === ch && i > 0)); road.style.transform = `scaleX(${i / (slides.length - 1)})`; num.textContent = `${i + 1} / ${slides.length}`; document.title = `${s.dataset.title} | รายงานฝ่าย IT พ.ย. ถึง ธ.ค. 2569`;
    $$('#menu button.go').forEach((b, k) => b.classList.toggle('on', k === i)); hideTip(); closeSheet(); closeZoom(); if (i) $('#hint').classList.remove('show'); if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', location.pathname + location.search + '#' + (i + 1));
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);

  // ---------- สารบัญ แผงตาราง ป้ายค่า
  const menu = $('#menu'), sheet = $('#sheet'), tip = $('#tip'); let last = -1;
  slides.forEach((s, i) => { const c = +s.dataset.ch || 0; if (c !== last) { const h = document.createElement('h5'); h.textContent = chapters[c].textContent; menu.append(h); last = c; } const b = document.createElement('button'); b.className = 'go'; b.innerHTML = `<span>${i + 1}</span>`; b.append(s.dataset.title); b.onclick = () => { menu.classList.remove('show'); go(i); }; menu.append(b); });
  const closeSheet = () => sheet.classList.remove('show'), hideTip = () => tip.classList.remove('show');
  $$('[data-sheet]').forEach(b => b.onclick = () => { const [t, h] = Sheets[b.dataset.sheet](); $('#sheet h4').textContent = t; $('#sheet .body').innerHTML = h; sheet.scrollTop = 0; sheet.classList.add('show'); });
  // ภาพหน้าจอ: ขยายจากตำแหน่งเดิมออกมากลางเวที กดอีกครั้งเพื่อปิด
  const zoom = $('#zoom'), zi = $('img', zoom); let zfrom = null;
  const closeZoom = () => { if (!zoom.classList.contains('show')) return; zoom.classList.remove('show'); if (zfrom) zi.style.transform = zfrom; };
  function openZoom(b) {
    const im = $('img', b), r = im.getBoundingClientRect(), st = stage.getBoundingClientRect(), k = Math.min(1440 / im.naturalWidth, 740 / im.naturalHeight, 1.6), w = im.naturalWidth * k, h = im.naturalHeight * k, x = 800 - w / 2, y = 430 - h / 2;
    zi.src = im.src; zi.alt = im.alt; zi.style.left = `${x}px`; zi.style.top = `${y}px`; zi.style.width = `${w}px`; zfrom = `translate(${((r.left - st.left) / scale - x).toFixed(1)}px,${((r.top - st.top) / scale - y).toFixed(1)}px) scale(${(r.width / scale / w).toFixed(4)},${(r.height / scale / h).toFixed(4)})`;
    zi.style.transition = 'none'; zi.style.transform = zfrom; void zi.offsetWidth; zi.style.transition = ''; $('p', zoom).textContent = b.dataset.cap; zoom.classList.add('show'); zi.style.transform = 'none'; b.blur(); hideTip();
  }
  $$('.scr').forEach(b => b.addEventListener('click', () => openZoom(b))); zoom.onclick = closeZoom;
  $$('.close').forEach(b => b.onclick = () => b.parentNode.classList.remove('show')); $('#btn-menu').onclick = () => menu.classList.toggle('show'); $('#btn-prev').onclick = prev; $('#btn-next').onclick = next;
  const full = () => document.fullscreenElement ? document.exitFullscreen() : html.requestFullscreen && html.requestFullscreen(); $('#btn-full').onclick = full;
  chapters.forEach(b => b.onclick = () => go(+b.dataset.go - 1)); $$('[data-jump]').forEach(b => b.addEventListener('click', () => go(+b.dataset.jump - 1)));
  stage.addEventListener('pointermove', e => { const h = e.target.closest && e.target.closest('[data-tip]'); if (!h) { hideTip(); return; } const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / scale, y = (e.clientY - r.top) / scale; tip.innerHTML = ''; const b = document.createElement('b'); b.textContent = h.dataset.tip; tip.append(b, h.dataset.tips || ''); tip.style.left = `${Math.min(x + 18, 1600 - tip.offsetWidth - 16)}px`; tip.style.top = `${Math.max(10, y - tip.offsetHeight - 14)}px`; tip.classList.add('show'); });
  addEventListener('keydown', e => {
    const k = e.key; if (e.ctrlKey || e.metaKey || e.altKey) return; if ((k === ' ' || k === 'Enter') && document.activeElement && document.activeElement.tagName === 'BUTTON') return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); next(); } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0); else if (k === 'End') go(slides.length - 1); else if (/^[mMท]$/.test(k)) menu.classList.toggle('show'); else if (/^[fFด]$/.test(k)) full(); else if (k === 'Escape') { menu.classList.remove('show'); closeSheet(); closeZoom(); }
  });
  let tx = null; stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true }); stage.addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 50) d < 0 ? next() : prev(); }, { passive: true });
  addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n) go(n - 1); });

  // ---------- วาดทุกหน้าผ่าน ๆ หนึ่งรอบหลังม่านตอนโหลด การ์ดจอจะได้เตรียมคำสั่งวาดไว้ก่อน เปิดจริงแล้วไม่สะดุด
  const tick = () => new Promise(r => requestAnimationFrame(r));
  async function warm() {
    const c = document.createElement('div'); c.id = 'curtain'; document.body.append(c); await Promise.all($$('.slide img').map(i => i.decode ? i.decode().catch(() => 0) : 0));
    const until = performance.now() + 6000;
    for (const s of slides) {
      if (performance.now() > until) break; if (s.dataset.tone) html.dataset.tone = s.dataset.tone; stage.dataset.veil = s.dataset.veil || ''; s.classList.add('on'); await tick(); s.classList.add('go'); await tick(); html.classList.add('still'); await tick(); s.classList.remove('on', 'go'); html.classList.remove('still');
    }
    Year.warm(); await tick(); await City.warm(tick); html.classList.add('still'); html.dataset.tone = 'dusk'; stage.dataset.veil = ''; await tick(); await tick(); html.classList.remove('still'); c.classList.add('gone'); setTimeout(() => c.remove(), 900);
  }

  // ---------- หน้าข้ามปี: พื้นเปลี่ยนสีจากจุดที่เลข 7 ลงพื้น
  const yearBox = $('#newyear'), yearReady = Year.init({ box: yearBox, still, land: (quick, x, y) => { html.dataset.tone = 'dawn'; City.tone(true, quick, x, y); City.lamp(0); } });
  $('.again', yearBox).onclick = e => { e.currentTarget.blur(); html.dataset.tone = 'dusk'; City.tone(false); City.lamp(1); Year.play(); };

  // ---------- เริ่ม: รอฟอนต์กับภาพเมืองก่อน แล้วบินเข้าหน้าแรก
  City.init({ world: $('#world'), day: $('#day'), sky: $('#sky'), canvas: $('#lights'), neon: $('#neon'), plat: $('#plat'), scale: () => scale, still }); fit.ok = true;
  const here = slides[(parseInt(location.hash.slice(1)) || 1) - 1]; const fonts = document.fonts ? Promise.all(['300', '400', '500', '600', '700'].flatMap(w => [document.fonts.load(`${w} 40px 'Bai Jamjuree'`, 'กขฟ'), document.fonts.load(`${w} 40px 'Bai Jamjuree'`, '0123')])) : Promise.resolve();
  Promise.race([Promise.all([fonts, yearReady, still ? City.ready() : City.first().then(() => City.load(here && here.dataset.art || 'city'))]), new Promise(r => setTimeout(r, 6000))]).then(async () => {
    prepare(); if (!still) await warm(); const n = parseInt(location.hash.slice(1)) || 1; if (!still && n === 1) City.fly({ art: 'city', x: 800, y: 520, w: 520, dim: .0 }, true);
    go(n - 1, n !== 1 && !still ? false : still); html.classList.add('ready'); window.__ready = true; if (!still) { const h = $('#hint'); setTimeout(() => cur === 0 && h.classList.add('show'), 3200); setTimeout(() => h.classList.remove('show'), 9000); }
  });
  window.Deck = { go: n => go(n - 1), get at() { return cur + 1; }, n: slides.length };
})();
