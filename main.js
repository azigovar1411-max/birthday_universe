/* Логика сайта. Тексты и пути — в js/content.js */
(() => {
'use strict';
const C = window.CONTENT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
let entered = false;

/* ---------- тексты из content.js ---------- */
$$('[data-t]').forEach(el => {
  const v = el.dataset.t.split('.').reduce((o, k) => (o ? o[k] : undefined), C);
  if (typeof v === 'string') el.textContent = v;
});

/* ---------- SVG-заглушки ---------- */
const PAIRS = [['#1c2548', '#3b3566'], ['#0f1a38', '#2b4468'], ['#241f48', '#4a3d78'], ['#14213f', '#3a5878'], ['#1a1a3a', '#5a4a7a'], ['#101a30', '#34507a']];
function placeholder(label, i = 0) {
  const [a, b] = PAIRS[i % PAIRS.length];
  const stars = Array.from({ length: 22 }, (_, k) => `<circle cx="${(k * 53 + i * 31) % 400}" cy="${(k * 79 + i * 17) % 500}" r="${(k % 3) * .4 + .6}" fill="#dfe6f5" opacity="${.3 + (k % 5) * .12}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="m" cx=".35" cy=".35"><stop offset="0" stop-color="#f4f1e6"/><stop offset="1" stop-color="#8e95ab"/></radialGradient></defs><rect width="400" height="500" fill="url(#g)"/>${stars}<circle cx="290" cy="130" r="46" fill="url(#m)" opacity=".9"/><circle cx="310" cy="118" r="42" fill="${a}" opacity=".35"/><path d="M0 420 Q100 380 200 410 T400 395 V500 H0Z" fill="#070b1a" opacity=".6"/><text x="200" y="285" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#cfd6e4" opacity=".85">${label}</text><text x="200" y="315" text-anchor="middle" font-family="sans-serif" font-size="11" letter-spacing="3" fill="#8fa0b8">ЗАМЕНИТЕ В CONTENT.JS</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function makeImg(src, label, i, alt) {
  const im = new Image();
  im.alt = alt || label; im.decoding = 'async'; im.draggable = false;
  im.onerror = () => { im.onerror = null; im.src = placeholder(label, i); };
  im.src = src || placeholder(label, i);
  return im;
}

/* ---------- Небо: звёзды, дождь, молнии ---------- */
const cv = $('#sky'), ctx = cv.getContext('2d');
let W = 0, H = 0, stars = [], drops = [], bolts = [], running = true, last = 0;
const WIND = 0.26;
function newDrop(init) { const z = Math.random(); return { x: rnd(-100, W + 100), y: init ? rnd(0, H) : -30, z, l: 10 + z * 22, v: 9 + z * 14 }; }
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: rnd(0, W), y: rnd(0, H * .85), r: rnd(.25, 1.4), p: rnd(0, 6.28), s: rnd(.4, 1.9), a: rnd(.3, .9) }));
  drops = Array.from({ length: reduce ? 0 : Math.min(420, Math.round(W * H / 3300)) }, () => newDrop(true));
}
function makeBolt(x, big) {
  const pts = [[x, -10]], branches = []; let cx = x, cy = -10;
  const end = H * (big ? .82 : rnd(.45, .62));
  while (cy < end) {
    cx += rnd(-.5, .5) * (big ? 50 : 32); cy += rnd(14, 40); pts.push([cx, cy]);
    if (Math.random() < (big ? .18 : .1)) {
      let bx = cx, by = cy; const bp = [[bx, by]], dir = Math.random() < .5 ? -1 : 1, n = 3 + (Math.random() * 5 | 0);
      for (let i = 0; i < n; i++) { bx += dir * rnd(8, 24); by += rnd(8, 22); bp.push([bx, by]); }
      branches.push(bp);
    }
  }
  bolts.push({ pts, branches, life: 1, big });
}
function drawBolts(dt) {
  bolts = bolts.filter(b => b.life > 0);
  for (const b of bolts) {
    b.life -= dt / (b.big ? 1000 : 520);
    const a = clamp(b.life, 0, 1) * (Math.random() < .25 ? .35 : 1) * (b.big ? .95 : .5);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#e4ecff'; ctx.shadowColor = '#9fb4ff'; ctx.shadowBlur = b.big ? 26 : 14; ctx.lineJoin = 'round';
    const path = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
    ctx.lineWidth = b.big ? 2.6 : 1.4; path(b.pts);
    ctx.lineWidth = b.big ? 1.2 : .7; b.branches.forEach(path);
    ctx.restore();
  }
}
function frame(t) {
  if (!running) return;
  const dt = Math.min(40, t - last || 16); last = t; const k = dt / 16;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#dfe6f5';
  for (const s of stars) { ctx.globalAlpha = s.a * (.55 + .45 * Math.sin(t * .001 * s.s + s.p)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }
  for (const d of drops) { d.y += d.v * k; d.x += d.v * k * WIND; if (d.y > H + 20) Object.assign(d, newDrop(false), { x: rnd(-200, W)}); }
  ctx.strokeStyle = '#a9b8d8'; ctx.lineCap = 'round';
  for (const pass of [0, 1]) {
    ctx.globalAlpha = pass ? .34 : .16; ctx.lineWidth = pass ? 1.15 : .7; ctx.beginPath();
    for (const d of drops) if ((d.z >= .5) === !!pass) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * WIND, d.y + d.l); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1; drawBolts(dt);
  requestAnimationFrame(frame);
}
window.addEventListener('resize', resize); resize();
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = 0; requestAnimationFrame(frame); } });
requestAnimationFrame(frame);

/* параллаксы луны */
const moon = $('#moon'); let mx = 0, my = 0, sy = 0, ticking = false;
function moveMoon() { ticking = false; moon.style.transform = `translate3d(${mx * -14}px,${my * -10 - sy * .04}px,0)`; }
window.addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; if (!ticking) { ticking = true; requestAnimationFrame(moveMoon); } }, { passive: true });
window.addEventListener('scroll', () => { sy = window.scrollY; if (!ticking) { ticking = true; requestAnimationFrame(moveMoon); } }, { passive: true });

/* ---------- Звук: музыка + гром ---------- */
let actx = null, master = null, noiseBuf = null, soundOn = false, audioMissing = false;
const audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
audio.addEventListener('error', () => { audioMissing = true; $('#music').title = 'Добавьте файл ' + C.music.src; });
audio.src = C.music.src;
let vol = clamp(C.music.volume ?? .5, 0, 1), curVol = 0, tgtVol = 0, fading = false;
function fadeLoop() {
  curVol += (tgtVol - curVol) * .06;
  if (Math.abs(tgtVol - curVol) < .004) { curVol = tgtVol; fading = false; if (!tgtVol && !soundOn) audio.pause(); }
  audio.volume = clamp(curVol, 0, 1);
  if (fading) requestAnimationFrame(fadeLoop);
}
function setTarget(v) { tgtVol = v; if (!fading) { fading = true; requestAnimationFrame(fadeLoop); } }
function playAudio() { const p = audio.play(); if (p && p.catch) p.catch(() => {}); }
function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || actx) return;
  try {
    actx = new AC(); master = actx.createGain(); master.gain.value = .5; master.connect(actx.destination);
    noiseBuf = actx.createBuffer(1, actx.sampleRate * 5, actx.sampleRate);
    const d = noiseBuf.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  } catch (e) { actx = null; }
}
function thunder(p = 1, delay = .5) {
  if (!actx || !soundOn || !noiseBuf) return;
  const t0 = actx.currentTime + delay, dur = 2.6 + p * 2;
  const src = actx.createBufferSource(); src.buffer = noiseBuf;
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(260 + p * 120, t0); lp.frequency.exponentialRampToValueAtTime(70, t0 + dur);
  const g = actx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.22 * p + .05, t0 + .25); g.gain.setTargetAtTime(0, t0 + .5, dur / 3.2);
  src.connect(lp); lp.connect(g); g.connect(master); src.start(t0, rnd(0, 1.5), dur + 1); src.stop(t0 + dur + 1);
}
const musicBtn = $('#musicBtn'), volEl = $('#volume'), bars = $$('#music .bars i');
volEl.value = Math.round(vol * 100);
function syncMusicUI() { musicBtn.setAttribute('aria-pressed', String(soundOn)); }
musicBtn.addEventListener('click', () => {
  initAudio(); if (actx && actx.state === 'suspended') actx.resume();
  soundOn = !soundOn;
  if (soundOn) { playAudio(); setTarget(vol); } else setTarget(0);
  syncMusicUI();
});
volEl.addEventListener('input', () => { vol = volEl.value / 100; if (soundOn) setTarget(vol); });
(function viz(t) {
  bars.forEach((b, i) => { const on = soundOn && !audioMissing; b.style.height = (on ? 3 + (.5 + .5 * Math.sin(t * .004 * (1 + i * .37) + i * 1.7)) * 13 * (.4 + curVol * 1.2) : 3) + 'px'; });
  requestAnimationFrame(viz);
})(0);

/* ---------- Вспышки ---------- */
const flashEl = $('#flash');
function flash(power = 1, bolt = true, x) {
  if (reduce) return;
  flashEl.animate([{ opacity: 0 }, { opacity: .3 * power, offset: .07 }, { opacity: .04, offset: .2 }, { opacity: .24 * power, offset: .3 }, { opacity: 0 }], { duration: 650 + power * 250, easing: 'ease-out' });
  if (bolt) makeBolt(x ?? rnd(W * .08, W * .92), false);
  thunder(.4 + power * .5, rnd(.6, 2.2));
}
(function storm() { setTimeout(() => { if (entered && !document.hidden) flash(rnd(.25, .6)); storm(); }, rnd(9000, 24000)); })();

/* ---------- Вход ---------- */
$('#enterBtn').addEventListener('click', () => {
  if (entered) return; entered = true;
  initAudio(); if (actx && actx.state === 'suspended') actx.resume();
  soundOn = true; playAudio(); setTarget(vol); syncMusicUI();
  const intro = $('#intro'); intro.classList.add('leaving'); document.body.classList.add('entered');
  setTimeout(() => flash(.55), 500);
  setTimeout(() => { intro.hidden = true; document.body.classList.remove('locked'); window.scrollTo(0, 0); }, 2100);
});

/* ---------- Навигация и появление ---------- */
const sections = $$('.scene'), nav = $('#nav');
sections.forEach(s => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.dataset.title);
  b.innerHTML = `<i></i><span>${s.dataset.title}</span>`; b.addEventListener('click', () => s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  nav.appendChild(b);
});
const navBtns = $$('button', nav);
const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = sections.indexOf(e.target); navBtns.forEach((b, j) => b.classList.toggle('on', i === j)); } }), { threshold: .5 });
sections.forEach(s => secIO.observe(s));
const revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
const observeReveal = (root = document) => $$('.reveal:not(.in)', root).forEach(el => revIO.observe(el));
observeReveal();

/* ---------- Модальные окна ---------- */
let openModal = null, lastFocus = null;
function showModal(m) { lastFocus = document.activeElement; m.hidden = false; requestAnimationFrame(() => m.classList.add('show')); openModal = m; const x = $('.x', m); x && x.focus({ preventScroll: true }); }
function hideModal(m) {
  if (!m) return; m.classList.remove('show'); openModal = null;
  const v = $('video', m); if (v) v.pause();
  setTimeout(() => { if (!m.classList.contains('show')) { m.hidden = true; if (m.id === 'lightbox') $('#lbStage').textContent = ''; } }, 650);
  lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
}
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hideModal(m); }));
document.addEventListener('keydown', e => {
  if (!openModal) return;
  if (e.key === 'Escape') { hideModal(openModal); return; }
  if (openModal.id === 'lightbox') { if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); }
});

/* ---------- Письмо ---------- */
const env = $('#envelope'); let envTimer = 0;
function buildLetter() {
  const L = C.letter, body = $('#letterBody'); body.textContent = '';
  const g = document.createElement('p'); g.className = 'greet'; g.textContent = L.greeting; body.appendChild(g);
  L.paragraphs.forEach((t, i) => { const p = document.createElement('p'); p.className = 'pp'; p.textContent = t; p.style.animationDelay = (.6 + i * .7) + 's'; body.appendChild(p); });
  const s = document.createElement('p'); s.className = 'sign'; s.textContent = L.signature; s.style.animationDelay = (.8 + L.paragraphs.length * .7) + 's'; body.appendChild(s);
}
function openEnvelope() {
  if (env.classList.contains('open')) { buildLetter(); showModal($('#letterModal')); return; }
  env.classList.add('open'); clearTimeout(envTimer);
  envTimer = setTimeout(() => { buildLetter(); showModal($('#letterModal')); }, reduce ? 100 : 1900);
}
env.addEventListener('click', openEnvelope);
env.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); } });

/* ---------- Букет ---------- */
const NS = 'http://www.w3.org/2000/svg';
function se(name, attrs = {}, parent) { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const svg = $('#bouquetSvg'), defs = se('defs', {}, svg);
function grad(id, c1, c2) { const g = se('linearGradient', { id, x1: 0, y1: 1, x2: 0, y2: 0 }, defs); se('stop', { offset: 0, 'stop-color': c2 }, g); se('stop', { offset: 1, 'stop-color': c1 }, g); }
const FL = [
  { x: 200, y: 108, g: ['#d4c6f4', '#4d3d86'], core: 8, rings: [{ n: 12, rx: 12, ry: 34, r0: 4 }, { n: 10, rx: 10, ry: 26, r0: 2, rot: 18 }, { n: 8, rx: 8, ry: 18, r0: 1, rot: 5 }, { n: 6, rx: 6, ry: 11, r0: 0, rot: 30 }] },
  { x: 106, y: 182, g: ['#e4eaf6', '#6f86ad'], core: 12, dots: true, rings: [{ n: 18, rx: 6, ry: 34, r0: 10 }] },
  { x: 294, y: 174, g: ['#efe2bd', '#a2853f'], core: 4, stamens: true, rings: [{ n: 6, ry: 64, pt: 1, rx: 15, rot: 0 }, { n: 6, ry: 52, pt: 1, rx: 13, rot: 30 }] },
  { x: 142, y: 268, g: ['#c7a3d6', '#5b3f7f'], core: 0, rings: [{ n: 5, rx: 22, ry: 27, r0: 14 }, { n: 5, rx: 18, ry: 22, r0: 8, rot: 36 }, { n: 4, rx: 13, ry: 16, r0: 4, rot: 10 }, { n: 3, rx: 8, ry: 10, r0: 1, rot: 50 }] },
  { x: 262, y: 262, g: ['#bfd2ee', '#3d5a96'], core: 5, rings: [{ n: 13, rx: 5, ry: 25, r0: 6, pt: 1 }, { n: 9, rx: 4, ry: 15, r0: 3, rot: 20, pt: 1 }] }
];
grad('lf', '#5b7d7a', '#243a3c'); grad('paper', '#3a4478', '#1b2142');
const rg = se('radialGradient', { id: 'core', cx: .4, cy: .35, r: .8 }, defs); se('stop', { offset: 0, 'stop-color': '#f0dca4' }, rg); se('stop', { offset: 1, 'stop-color': '#9b7d3a' }, rg);
const BX = 200, BY = 486;
/* листья и стебли */
const back = se('g', {}, svg);
[[150, 330, -50], [250, 322, 48], [118, 360, -70], [282, 356, 66], [196, 300, -12], [172, 392, -28], [228, 388, 30]].forEach(([x, y, r], i) => {
  se('path', { d: 'M0 0 C14 -16 12 -52 0 -78 C-12 -52 -14 -16 0 0Z', fill: 'url(#lf)', opacity: .92 - (i % 3) * .1, transform: `translate(${x} ${y}) rotate(${r}) scale(${.8 + (i % 3) * .15})` }, back);
});
FL.forEach(f => { const sx = BX + (f.x - BX) * .1; se('path', { d: `M${sx} ${BY} C${sx} ${BY - 110} ${f.x} ${f.y + 170} ${f.x} ${f.y + 14}`, fill: 'none', stroke: '#3d5d5c', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, svg); });
/* цветы */
const flowers = [];
FL.forEach((f, idx) => {
  const gid = 'pg' + idx; grad(gid, f.g[0], f.g[1]);
  const fl = se('g', { class: 'flower', transform: `translate(${f.x} ${f.y})`, tabindex: 0, role: 'button', 'aria-label': `Цветок ${idx + 1} из 5` }, svg);
  se('circle', { r: 58, fill: 'transparent' }, fl);
  se('circle', { class: 'ring', r: 46 }, fl);
  const head = se('g', { class: 'head' }, fl); head.style.animationDelay = (-idx * 1.3) + 's';
  f.rings.forEach(r => {
    for (let k = 0; k < r.n; k++) {
      const a = k * 360 / r.n + (r.rot || 0);
      if (r.pt) se('path', { d: 'M0 0 C14 -20 12 -50 0 -70 C-12 -50 -14 -20 0 0Z', transform: `rotate(${a}) translate(0 ${-(r.r0 || 4)}) scale(${(r.rx || 15) / 15} ${r.ry / 70})`, fill: `url(#${gid})`, stroke: 'rgba(255,255,255,.18)', 'stroke-width': .6 }, head);
      else se('ellipse', { cx: 0, cy: -(r.ry + r.r0), rx: r.rx, ry: r.ry, transform: `rotate(${a})`, fill: `url(#${gid})`, stroke: 'rgba(255,255,255,.16)', 'stroke-width': .6 }, head);
    }
  });
  if (f.core) se('circle', { r: f.core, fill: 'url(#core)' }, head);
  if (f.dots) for (let k = 0; k < 10; k++) { const a = k * .628; se('circle', { cx: Math.cos(a) * 15, cy: Math.sin(a) * 15, r: 1.6, fill: '#d9bf82' }, head); }
  if (f.stamens) for (let k = 0; k < 6; k++) { const a = k * 1.047 + .3; se('line', { x1: 0, y1: 0, x2: Math.cos(a) * 18, y2: Math.sin(a) * 18, stroke: '#c4a66a', 'stroke-width': 1.2 }, head); se('circle', { cx: Math.cos(a) * 18, cy: Math.sin(a) * 18, r: 2, fill: '#8a6a2a' }, head); }
  flowers.push(fl);
});
/* обёртка и лента */
se('path', { d: 'M96 392 L304 392 L222 512 L178 512 Z', fill: 'url(#paper)', stroke: 'rgba(200,210,235,.25)', 'stroke-width': 1, opacity: .96 }, svg);
se('path', { d: 'M96 392 L200 430 L304 392', fill: 'none', stroke: 'rgba(200,210,235,.18)' }, svg);
se('path', { d: 'M150 446 Q200 462 250 446', fill: 'none', stroke: '#c4a66a', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
se('path', { d: 'M200 454 C176 430 160 452 182 466 Z M200 454 C224 430 240 452 218 466 Z', fill: '#b9995a' }, svg);
se('circle', { cx: 200, cy: 456, r: 5, fill: '#d8bd80' }, svg);
let seen = new Set();
flowers.forEach((fl, i) => {
  const open = () => {
    fl.classList.remove('pulse'); void fl.getBoundingClientRect(); fl.classList.add('pulse');
    setTimeout(() => {
      const d = C.bouquet[i] || {}, ph = $('#fPhoto'); ph.textContent = '';
      ph.appendChild(makeImg(d.photo, 'Цветок ' + (i + 1), i, 'Фотография ' + (i + 1)));
      $('#fReason').textContent = d.reason || '';
      showModal($('#flowerModal')); fl.classList.add('seen'); seen.add(i); $('#bqCount').textContent = seen.size;
    }, reduce ? 0 : 520);
  };
  fl.addEventListener('click', open);
  fl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});

/* ---------- Галерея ---------- */
const media = C.gallery.map(g => Object.assign({}, g));
let lbIndex = 0;
function buildGallery() {
  const grid = $('#galleryGrid'); grid.textContent = '';
  media.forEach((m, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'g-item reveal s-' + (m.size || 'sq'); b.style.transitionDelay = (i % 4) * 90 + 'ms';
    b.setAttribute('aria-label', (m.type === 'video' ? 'Видео: ' : 'Фото: ') + (m.caption || i + 1));
    b.appendChild(makeImg(m.type === 'video' ? m.poster : m.src, m.type === 'video' ? 'Видео ' + (i + 1) : 'Фото ' + (i + 1), i, m.caption));
    if (m.type === 'video') { const p = document.createElement('span'); p.className = 'g-play'; b.appendChild(p); }
    const c = document.createElement('span'); c.className = 'g-cap'; c.textContent = m.caption || ''; b.appendChild(c);
    b.addEventListener('click', () => lbOpen(i)); grid.appendChild(b);
  });
  observeReveal(grid);
}
function lbRender() {
  const m = media[lbIndex], st = $('#lbStage'); st.textContent = '';
  if (m.type === 'video') {
    const v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.poster = m.poster || ''; v.src = m.src;
    v.addEventListener('error', () => { st.textContent = ''; const d = document.createElement('div'); d.className = 'lb-msg'; d.textContent = 'Видео пока не добавлено: ' + m.src; st.appendChild(d); }, { once: true });
    st.appendChild(v);
  } else st.appendChild(makeImg(m.src, 'Фото ' + (lbIndex + 1), lbIndex, m.caption));
  $('#lbCap').textContent = m.caption || '';
}
function lbOpen(i) { lbIndex = i; lbRender(); showModal($('#lightbox')); }
function lbStep(d) { lbIndex = (lbIndex + d + media.length) % media.length; lbRender(); }
$('#lbPrev').addEventListener('click', () => lbStep(-1)); $('#lbNext').addEventListener('click', () => lbStep(1));
$('#addPhoto').addEventListener('change', e => {
  Array.from(e.target.files).forEach(f => { if (f.type.startsWith('image/')) media.push({ type: 'photo', src: URL.createObjectURL(f), caption: f.name.replace(/\.[^.]+$/, ''), size: 'sq' }); });
  e.target.value = ''; buildGallery();
});
buildGallery();

/* ---------- Звёзды ---------- */
const map = $('#skyMap'), lines = $('#starLines'), S = C.stars;
S.items.forEach((s, i) => { if (i) { const p = S.items[i - 1]; se('line', { x1: p.x, y1: p.y, x2: s.x, y2: s.y }, lines); } });
const msg = $('#starMsg'); let starBtns = [];
function setMsg(t, x) { msg.classList.add('swap'); setTimeout(() => { $('#starTitle').textContent = t; $('#starText').textContent = x; msg.classList.remove('swap'); }, 280); }
setMsg(S.prompt.title, S.prompt.text);
S.items.forEach((s, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'star'; b.style.left = s.x + '%'; b.style.top = s.y + '%'; b.setAttribute('aria-label', s.title);
  b.innerHTML = '<i></i>'; b.firstChild.style.animationDelay = (-i * .7) + 's';
  b.addEventListener('click', () => { starBtns.forEach(x => x.classList.remove('on')); b.classList.add('on'); setMsg(s.title, s.text); });
  map.appendChild(b); starBtns.push(b);
});
S.hidden.forEach(h => {
  const g = document.createElement('span'); g.className = 'glyph'; g.textContent = h.glyph; g.style.left = h.x + '%'; g.style.top = h.y + '%'; g.dataset.hint = h.hint; g.tabIndex = 0;
  g.addEventListener('click', () => { g.classList.toggle('on'); setTimeout(() => g.classList.remove('on'), 3500); }); map.appendChild(g);
});

/* ---------- Финал: желание ---------- */
const wishBtn = $('#wishBtn'); let wished = false;
const LEAF = ['#b88a4a', '#9a6a3a', '#7d4f3a', '#c9a96a', '#8a5a34', '#a77b46'];
function leafEl(color) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('class', 'leaf');
  s.innerHTML = `<path d="M20 2 C32 10 36 22 20 38 C4 22 8 10 20 2Z" fill="${color}" opacity=".92"/><path d="M20 4 V38 M20 16 L28 11 M20 24 L12 19 M20 28 L28 23" stroke="rgba(30,16,8,.45)" stroke-width="1" fill="none"/>`;
  return s;
}
function releaseLeaves() {
  const r = wishBtn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, box = $('#leaves'), n = reduce ? 10 : (W < 600 ? 34 : 54);
  for (let i = 0; i < n; i++) {
    const el = leafEl(LEAF[i % LEAF.length]), sz = rnd(18, 42); el.style.width = el.style.height = sz + 'px'; el.style.marginLeft = el.style.marginTop = -sz / 2 + 'px'; box.appendChild(el);
    const a = rnd(0, 6.283), dist = rnd(.25, 1) * Math.max(W, H) * .75, dx = Math.cos(a) * dist, dy = Math.sin(a) * dist * .8, rot = rnd(-540, 540), fall = rnd(120, 360), dur = rnd(2800, 5200);
    const anim = el.animate([
      { transform: `translate(${cx}px,${cy}px) rotate(0deg) scale(.2)`, opacity: 0 },
      { transform: `translate(${cx + dx * .55}px,${cy + dy * .55}px) rotate(${rot * .5}deg) scale(1)`, opacity: 1, offset: .35 },
      { transform: `translate(${cx + dx}px,${cy + dy + fall}px) rotate(${rot}deg) scale(.9)`, opacity: 0 }
    ], { duration: dur, delay: rnd(0, 350), easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'forwards' });
    anim.onfinish = () => el.remove();
  }
}
wishBtn.addEventListener('click', () => {
  if (wished) return; wished = true; wishBtn.disabled = true;
  const x = wishBtn.getBoundingClientRect().left + wishBtn.offsetWidth / 2;
  if (!reduce) {
    flashEl.animate([{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: .25, offset: .16 }, { opacity: .85, offset: .26 }, { opacity: .1, offset: .45 }, { opacity: .35, offset: .52 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out' });
    makeBolt(clamp(x + rnd(-60, 60), 40, W - 40), true); setTimeout(() => makeBolt(rnd(W * .15, W * .85), true), 260);
    document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 500);
  }
  thunder(1.4, .25);
  setTimeout(releaseLeaves, reduce ? 0 : 320);
  setTimeout(() => { wishBtn.classList.add('gone'); $('.wish-inner').classList.add('done'); }, 1500);
  setTimeout(() => { const f = $('#finalText'); f.textContent = C.finalText; requestAnimationFrame(() => f.classList.add('show')); }, reduce ? 200 : 2300);
});
})();
