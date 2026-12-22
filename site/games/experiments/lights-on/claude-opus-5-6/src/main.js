/* Lights On: drawing, input and sound. The rules are in sim.js. */
(function () {
  'use strict';
  const { create, C, DT } = window.LightsOn, $ = id => document.getElementById(id);
  const cv = $('floor'), g = cv.getContext('2d', { alpha: false }), layer = document.createElement('canvas'), lg = layer.getContext('2d');
  const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let calm = calmQuery.matches; calmQuery.addEventListener('change', e => { calm = e.matches; });
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
  const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);

  /* Three ways to see the same floor: in the dark, under the lamp, and with the lights on. */
  const PAL = {
    dark: { floor: '#14110d', tile: '#1a1611', lane: '#211b13', dash: '#372c1c', wall: '#0d0b09', body: '#231d15', edge: '#4a3d29', top: '#2b2419', part: '#3b3122', stripe: '#33291a' },
    lamp: { floor: '#7d5a29', tile: '#86622e', lane: '#5b401d', dash: '#f0b548', wall: '#2b1f10', body: '#46341d', edge: '#ffd98c', top: '#64492a', part: '#c99b52', stripe: '#ffc04a' },
    day: { floor: '#b4b0a2', tile: '#bdb9ab', lane: '#97938a', dash: '#f4e9c8', wall: '#26241f', body: '#4b5257', edge: '#262b2e', top: '#68737a', part: '#a9b7bd', stripe: '#f2b32c' },
  };

  let S, mode = 'title', W = 0, H = 0, dpr = 1, V = { x: 0, y: 0, k: 1 }, floors = {}, sprites = {}, titleBox = null, coolShown = '';
  let clock = 0, last = 0, acc = 0, hold = 0, shake = 0, flash = 0, overT = 0, paused = false, shownMoney = 0, cursor = null;
  let bits = [], pops = [], rings = [], bolts = [], ghosts = [], reveal = null, tapsInDark = 0, said = {}, sayT = 0;
  let best = 0; try { best = +localStorage.getItem('lights-on-best-claude-opus-5-6') || 0; } catch (e) { /* private mode */ }

  /* ---------- sound ---------- */
  const snd = { ctx: null, mute: false };
  function audio() {
    if (snd.ctx) { if (snd.ctx.state === 'suspended') snd.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const a = snd.ctx = new A(); snd.out = a.createGain(); snd.out.gain.value = snd.mute ? 0 : .8;
      const comp = a.createDynamicsCompressor(); snd.out.connect(comp); comp.connect(a.destination);
      const buf = snd.noise = a.createBuffer(1, a.sampleRate, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      snd.hum = a.createGain(); snd.hum.gain.value = .035; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170; lp.connect(snd.hum); snd.hum.connect(snd.out);
      for (const f of [50, 75.4, 100.6]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); }
    } catch (e) { snd.ctx = null; }
  }
  function tone(type, f0, f1, dur, vol, delay, x) {
    if (!snd.ctx || snd.mute) return;
    const a = snd.ctx, t = a.currentTime + (delay || 0), o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(v); pan(v, x); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(freq, q, dur, vol, delay, x) {
    if (!snd.ctx || snd.mute) return;
    const a = snd.ctx, t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = snd.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(v); pan(v, x); s.start(t, Math.random() * .7); s.stop(t + dur);
  }
  function pan(node, x) {
    if (x == null || !snd.ctx.createStereoPanner) { node.connect(snd.out); return; }
    const p = snd.ctx.createStereoPanner(); p.pan.value = clamp((x / S.L.w * 2 - 1) * .8, -1, 1); node.connect(p); p.connect(snd.out);
  }
  const SFX = {
    zap: x => { tone('sawtooth', 1500, 90, .16, .16, 0, x); hiss(3200, .8, .12, .3, 0, x); },
    caught: x => { tone('square', 130, 45, .22, .16, .02, x); [523, 784, 1047].forEach((f, i) => tone('triangle', f, f, .16, .16, .07 + i * .06, x)); },
    wronged: x => { tone('triangle', 330, 294, .22, .2, .12, x); tone('triangle', 247, 150, .5, .2, .36, x); hiss(400, 1, .15, .25, .1, x); },
    spark: x => hiss(rnd(3500, 7000), 3, rnd(.02, .07), .17, 0, x),
    deliver: x => { tone('sine', 880, 880, .06, .025, 0, x); tone('sine', 1320, 1320, .09, .025, .05, x); },
    land: x => { tone('sine', 120, 45, .14, .2, 0, x); hiss(700, 1, .06, .12, 0, x); },
    broke: x => { tone('sine', 110, 28, .8, .5, 0, x); hiss(300, .7, .5, .5, 0, x); tone('square', 220, 60, .4, .08, .05, x); },
    order: () => { tone('square', 392, 392, .06, .05); tone('square', 587, 587, .1, .05, .07); },
    clunk: i => { tone('square', 95, 40, .16, .3, i * .17); hiss(1500, 1, .06, .35, i * .17); },
    peek: i => { tone('sawtooth', 220 * Math.pow(1.122, i % 9), 200, .13, .1); },
    dawn: () => [262, 392, 523, 659].forEach((f, i) => tone('triangle', f, f, 1.3 - i * .15, .1, .55 + i * .09)),
    start: () => { tone('square', 95, 40, .14, .3); hiss(1500, 1, .06, .3); },
  };

  /* ---------- layout ---------- */
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); titleBox = null;
    const probe = $('hud').getBoundingClientRect(), top = probe.bottom, side = Math.max(0, probe.left - 16), btn = getComputedStyle($('order'));
    const low = H <= 480 && W > H, bar = low ? parseFloat(btn.right) + parseFloat(btn.width) + 8 : side; // a phone on its side gets the button beside the floor
    const bot = low ? 8 : parseFloat(btn.bottom) + 56 + 12, fw = W - side - bar, fh = Math.max(160, H - top - bot), aspect = clamp(fw / fh, .42, 2.4);
    if (S) { if (Math.abs(S.L.w / S.L.h - aspect) > .004) { S.resize(aspect); remember(); } fit(fw, fh, side, top); }
    return { fw, fh, side, top, aspect };
  }
  function fit(fw, fh, side, top) {
    const k = Math.min(fw / S.L.w, fh / S.L.h);
    V = { k, x: side + (fw - S.L.w * k) / 2, y: top + (fh - S.L.h * k) / 2 }; floors = {}; sprites = {};
  }
  function begin(demo) {
    const m = resize();
    S = create({ seed: (Math.random() * 1e9) | 0, aspect: m.aspect, demo });
    fit(m.fw, m.fh, m.side, m.top);
    bits = []; pops = []; rings = []; bolts = []; ghosts = []; reveal = null; said = {}; sayT = 0; shownMoney = 0; $('money').textContent = '$0'; tapsInDark = 0; acc = 0; hold = 0; shake = 0; flash = 0;
    $('say').classList.remove('show'); $('order').classList.remove('in', 'fresh');
    [...$('lives').children].forEach(i => i.classList.remove('gone'));
  }

  /* ---------- floor ---------- */
  function floor(name) {
    if (floors[name]) return floors[name];
    const c = document.createElement('canvas'), p = PAL[name], L = S.L; c.width = cv.width; c.height = cv.height;
    const x = c.getContext('2d', { alpha: false }); x.fillStyle = p.wall; x.fillRect(0, 0, c.width, c.height);
    x.setTransform(V.k * dpr, 0, 0, V.k * dpr, V.x * dpr, V.y * dpr);
    x.fillStyle = p.floor; x.beginPath(); x.roundRect(2, 2, L.w - 4, L.h - 4, 8); x.fill();
    x.save(); x.clip(); x.fillStyle = p.tile;
    for (let i = 0; i * 34 < L.w; i++) for (let j = 0; j * 34 < L.h; j++) if ((i + j) % 2) x.fillRect(i * 34, j * 34, 34, 34);
    x.fillStyle = p.floor; for (const q of [[0, 0, 11, L.h], [L.w - 11, 0, 11, L.h], [0, 0, L.w, 11], [0, L.h - 11, L.w, 11]]) x.fillRect(...q);
    x.restore();
    const x0 = L.xs[0], x1 = L.xs[L.cols], y0 = L.ys[0], y1 = L.ys[L.rows];
    x.strokeStyle = p.lane; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 32; x.beginPath();
    for (const v of L.xs) { x.moveTo(v, y0); x.lineTo(v, y1); } for (const v of L.ys) { x.moveTo(x0, v); x.lineTo(x1, v); } x.stroke();
    x.lineWidth = 26; x.beginPath(); for (const s of L.spots) { x.moveTo(s.x, s.dock.ly); x.lineTo(s.x, s.dock.y); } x.stroke();
    x.strokeStyle = p.dash; x.lineWidth = 2; x.lineCap = 'butt'; x.setLineDash([9, 9]); x.beginPath();
    for (const v of L.xs) { x.moveTo(v, y0); x.lineTo(v, y1); } for (const v of L.ys) { x.moveTo(x0, v); x.lineTo(x1, v); }
    for (const s of L.spots) { x.moveTo(s.x, s.dock.ly); x.lineTo(s.x, s.dock.y + 8); } x.stroke(); x.setLineDash([]);
    if (name === 'day') { x.fillStyle = '#ffffff22'; for (let i = 0; i < L.cols; i++) for (let j = 0; j < L.rows; j++) { x.beginPath(); x.ellipse(L.spots[j * L.cols + i].x, L.spots[j * L.cols + i].y, 75, 60, 0, 0, TAU); x.fill(); } }
    return floors[name] = c;
  }

  /* Glows are painted once per screen size and then copied. */
  function glowSprite(size, r0, r1, stops) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const x = c.getContext('2d'), m = size / 2, q = x.createRadialGradient(m, m, r0, m, m, r1);
    for (const [at, colour] of stops) q.addColorStop(at, colour);
    x.fillStyle = q; x.fillRect(0, 0, size, size);
    return c;
  }

  /* ---------- machines and robots ---------- */
  function machine(x, m, p, name) {
    const s = S.L.spots[m.id], lit = name !== 'dark', hurt = m.hit < .12;
    x.save(); x.translate(s.x + (hurt && !calm ? rnd(-1.2, 1.2) : 0), s.y + (hurt && !calm ? rnd(-1.2, 1.2) : 0));
    x.fillStyle = m.broken ? (lit ? '#2c241b' : '#120f0c') : p.body; x.strokeStyle = m.broken ? (lit ? '#5d4a32' : '#2e2519') : p.edge; x.lineWidth = lit ? 2 : 1.5;
    x.beginPath(); x.roundRect(-28, -22, 56, 44, 6); x.fill(); x.stroke();
    x.fillStyle = m.broken ? '#00000044' : p.stripe; for (let i = -2; i < 3; i++) x.fillRect(i * 6 - 2, 17, 4, 5);
    if (m.broken) {
      x.strokeStyle = lit ? '#ff7a4a' : '#a3442a'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -12); x.lineTo(10, 8); x.moveTo(10, -12); x.lineTo(-10, 8); x.stroke();
      x.restore(); return;
    }
    x.fillStyle = p.top; x.beginPath(); x.arc(0, -3, 17, 0, TAU); x.fill();
    const t = clock * (hurt ? 5 : 1) + m.id; x.fillStyle = x.strokeStyle = p.part; x.lineWidth = 3; x.lineCap = 'round';
    x.save(); x.translate(0, -3);
    if (m.id % 4 === 0) { x.rotate(t * 1.6); for (let i = 0; i < 3; i++) { x.rotate(TAU / 3); x.beginPath(); x.ellipse(0, -6, 3, 5, .4, 0, TAU); x.fill(); } }
    else if (m.id % 4 === 1) { const q = Math.abs(Math.sin(t * 1.8)) * 6; x.fillRect(-8, -9 + q, 16, 6); x.fillRect(-2, -10, 4, q + 3); x.fillRect(-9, 7, 18, 2.5); }
    else if (m.id % 4 === 2) { x.rotate(t); x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 4 < 2 ? 9.5 : 7; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.fillStyle = p.top; x.beginPath(); x.arc(0, 0, 3, 0, TAU); x.fill(); }
    else { for (let i = -1; i < 2; i++) { const q = 5 + 3 * Math.sin(t * 2.4 + i * 1.7); x.fillRect(i * 6 - 2, -q, 4, q * 2); } }
    x.restore();
    if (m.hp < 99.5) { // the ring empties as the machine is damaged; low ones pulse
      const f = m.hp / 100, low = f < .4, pulse = low ? .65 + .35 * Math.sin(clock * 9) : 1;
      x.lineCap = 'butt'; x.lineWidth = 4.5; x.strokeStyle = '#000000aa'; x.beginPath(); x.arc(0, -3, 17, 0, TAU); x.stroke();
      x.globalAlpha = pulse; x.strokeStyle = hurt ? '#fff6df' : low ? '#ff6a3d' : '#ffc14d'; x.beginPath(); x.arc(0, -3, 17, -Math.PI / 2, -Math.PI / 2 + TAU * f); x.stroke(); x.globalAlpha = 1;
    }
    x.restore();
  }

  /* The rules move in steps of 1/60 s and the screen refreshes on its own schedule, so robots are
     drawn between the last two steps. */
  const before = new WeakMap(), poses = [], lamp = { x: 0, y: 0, r: 0 };
  function remember() {
    for (const r of S.robots) {
      let p = before.get(r); if (!p) before.set(r, p = {});
      p.x = r.x; p.y = r.y; p.h = r.h; p.fall = r.fall; p.walked = r.walked;
    }
  }
  function interpolate(a) {
    poses.length = S.robots.length;
    for (let i = 0; i < poses.length; i++) {
      const r = S.robots[i], p = before.get(r) || r, q = poses[i] || (poses[i] = {});
      q.id = r.id; q.dead = r.dead; q.box = r.box;
      q.x = p.x + (r.x - p.x) * a; q.y = p.y + (r.y - p.y) * a; q.h = p.h + (r.h - p.h) * a;
      q.fall = p.fall + (r.fall - p.fall) * a; q.walked = p.walked + (r.walked - p.walked) * a;
    }
  }
  /* The lamp follows the pointer, so it is carried forward by the same easing rather than drawn late. */
  function aimLamp(a) {
    const l = S.light, dx = l.tx - l.x, dy = l.ty - l.y, d = Math.hypot(dx, dy);
    const go = d > .01 ? Math.min(d * (1 - Math.exp(-C.LIGHT_EASE * a * DT)), C.LIGHT_SPEED * a * DT) / d : 0;
    lamp.x = l.x + dx * go; lamp.y = l.y + dy * go; lamp.r = l.r;
  }

  function shell(x, r) { x.beginPath(); x.roundRect(-11, -9, 22, 18, 4); }
  function robot(x, r, name) {
    const up = r.fall > 0 ? r.fall / .55 : 0, z = 1 + up * up * 1.6;
    x.save(); x.translate(r.x, r.y - up * up * 60); x.rotate(r.h); x.scale(z, z);
    if (name === 'dark') {
      if (r.dead) { x.globalAlpha = .3; x.strokeStyle = '#6b5a40'; x.lineWidth = 1.2; shell(x); x.stroke(); x.restore(); return; }
      x.globalAlpha = 1 - up * .5; x.fillStyle = '#1f1a13'; x.strokeStyle = '#86714d'; x.lineWidth = 1.5; shell(x); x.fill(); x.stroke();
      x.fillStyle = '#c4a56c'; x.fillRect(5.5, -5, 2.5, 10);
      x.restore(); return;
    }
    const day = name === 'day', w = Math.sin(r.walked * .9);
    x.fillStyle = day ? '#23282b' : '#21170b'; x.fillRect(-10, -11, 20, 4); x.fillRect(-10, 7, 20, 4);
    x.fillStyle = day ? '#6d777c' : '#8a6a38'; for (let i = 0; i < 3; i++) { const q = -8 + ((i * 7 + r.walked) % 20 + 20) % 20 * .85; x.fillRect(q, -11, 2, 4); x.fillRect(q, 7, 2, 4); }
    x.fillStyle = r.dead ? (day ? '#8c8a84' : '#77603c') : day ? '#f5efdf' : '#ffe3a6'; x.strokeStyle = day ? '#23282b' : '#3a2811'; x.lineWidth = 1.5;
    x.beginPath(); x.roundRect(-11, -8.5, 22, 17, 4); x.fill(); x.stroke();
    x.fillStyle = day ? '#23282b' : '#2a1c0b'; x.beginPath(); x.roundRect(4, -6.5, 5, 13, 2); x.fill();
    if (r.dead) { x.strokeStyle = day ? '#c9c5ba' : '#c79b57'; x.lineWidth = 1.2; x.beginPath(); for (const y of [-3.5, 3.5]) { x.moveTo(5.200, y - 1.5); x.lineTo(8, y + 1.5); x.moveTo(8, y - 1.5); x.lineTo(5.200, y + 1.5); } x.stroke(); }
    else { x.fillStyle = day ? '#8fe3ff' : '#fffbe9'; const blink = Math.sin(clock * 1.1 + r.id * 2.4) > .985 ? .4 : 3; x.fillRect(5.5, -4.6, 2.2, blink); x.fillRect(5.5, 1.6, 2.2, blink); }
    if (r.box) { x.fillStyle = day ? '#c98a3e' : '#b9782c'; x.strokeStyle = day ? '#5b3c17' : '#4a2e0e'; x.lineWidth = 1.2; x.save(); x.translate(-4, w * .4); x.fillRect(-5.5, -5.5, 11, 11); x.strokeRect(-5.5, -5.5, 11, 11); x.beginPath(); x.moveTo(-5.5, 0); x.lineTo(5.5, 0); x.stroke(); x.restore(); }
    x.restore();
  }
  /* Shown only after a zap or when the lights come on: horns, teeth, red shell. */
  function culprit(x, px, py, rot, z, a) {
    x.save(); x.translate(px, py); x.scale(z, z); x.rotate(rot || 0); x.globalAlpha = a == null ? 1 : a;
    x.fillStyle = '#e5321e'; x.strokeStyle = '#2b0703'; x.lineWidth = 1.8;
    x.beginPath(); x.moveTo(-11, -7); x.lineTo(-13, -17); x.lineTo(-4, -11); x.lineTo(4, -11); x.lineTo(13, -17); x.lineTo(11, -7); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.roundRect(-13, -11, 26, 22, 5); x.fill(); x.stroke();
    x.fillStyle = '#fff4d6'; x.beginPath(); x.moveTo(-9, -6); x.lineTo(-2, -2); x.lineTo(-8, 0); x.closePath(); x.moveTo(9, -6); x.lineTo(2, -2); x.lineTo(8, 0); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-8, 4); for (let i = 0; i < 5; i++) { x.lineTo(-6.4 + i * 3.2, 8); x.lineTo(-4.8 + i * 3.2, 4); } x.closePath(); x.fill();
    x.restore();
  }

  function shadows(x, l) { // long shadows, away from the lamp
    x.fillStyle = '#1d1204c0'; x.beginPath();
    const cast = (cx, cy, hw, hh, rot, len) => {
      const co = Math.cos(rot), si = Math.sin(rot), pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, b]) => [cx + a * co - b * si, cy + a * si + b * co]);
      for (let i = 0; i < 4; i++) {
        const a = pts[i], b = pts[(i + 1) % 4], ea = [a[0] + (a[0] - l.x) * len, a[1] + (a[1] - l.y) * len], eb = [b[0] + (b[0] - l.x) * len, b[1] + (b[1] - l.y) * len];
        const quad = (b[0] - a[0]) * (ea[1] - a[1]) - (b[1] - a[1]) * (ea[0] - a[0]) > 0 ? [a, b, eb, ea] : [a, ea, eb, b];
        x.moveTo(quad[0][0], quad[0][1]); for (let j = 1; j < 4; j++) x.lineTo(quad[j][0], quad[j][1]); x.closePath();
      }
    };
    for (const s of S.L.spots) if (Math.hypot(s.x - l.x, s.y - l.y) < l.r + 45) cast(s.x, s.y, 27, 21, 0, .3);
    for (const r of poses) if (r.fall <= 0 && Math.hypot(r.x - l.x, r.y - l.y) < l.r + 20) cast(r.x, r.y, 10, 8, r.h, r.dead ? .12 : .28);
    x.fill();
  }

  /* ---------- effects ---------- */
  function burst(x, y, n, o) { for (let i = 0; i < n; i++) { const a = o.a == null ? rnd(0, TAU) : o.a + rnd(-o.s, o.s), v = rnd(o.v * .3, o.v); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(o.life * .5, o.life), c: o.c[i % o.c.length], w: o.w || 2, box: o.box, r: rnd(0, 6), vr: rnd(-12, 12) }); } }
  function pop(x, y, text, c, big) { pops.push({ x: clamp(x, 34, S.L.w - 34), y: Math.max(y, 34), text, c, big, t: 0 }); }
  function kick(n) { if (!calm) shake = Math.min(12, shake + n); }
  function strike(x, y) { bolts.push({ x, y, t: 0, seed: Math.random() * 99 }); }

  function say(text, secs, key) { if (key) { if (said[key]) return; said[key] = 1; } $('say').textContent = text; $('say').classList.add('show'); sayT = secs || 3.2; }
  function bump(el) { if (!calm && el.animate) el.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); }

  function drain() {
    for (const e of S.events) {
      if (e.type === 'spark') {
        const p = S.L.spots[e.m], a = Math.atan2(e.y - p.y, e.x - p.x);
        burst(e.x, e.y, 5, { a, s: 1.1, v: 170, life: .45, c: ['#fff6d8', '#ffd35a', '#ff8f2e'], w: 2 }); if (mode === 'play') SFX.spark(e.x);
      } else if (mode === 'title') continue;
      else if (e.type === 'deliver') { pop(e.x, e.y - 14, '+$' + C.PAY, '#ffcf6b'); SFX.deliver(e.x); }
      else if (e.type === 'repair') { if (S.isLit(e)) burst(e.x, e.y, 2, { v: 30, life: .5, c: ['#bff0ff'], w: 2 }); }
      else if (e.type === 'land') { rings.push({ x: e.x, y: e.y, t: 0, r: 30, c: '#d9b069', life: .35 }); SFX.land(e.x); }
      else if (e.type === 'order') SFX.order();
      else if (e.type === 'dark') { if (++tapsInDark >= 2 && !S.stats.caught) say('Light it first, then tap it.', 3); }
      else if (e.type === 'caught') {
        strike(e.x, e.y); SFX.zap(e.x); SFX.caught(e.x); hold = calm ? 0 : .07; kick(6); if (!calm) flash = .5;
        ghosts.push({ x: e.x, y: e.y, t: 0, bad: true, vr: rnd(-5, 5), vx: rnd(-30, 30) }); rings.push({ x: e.x, y: e.y, t: 0, r: 64, c: '#fff2c9', life: .4 });
        burst(e.x, e.y, 26, { v: 300, life: .6, c: ['#ff5a36', '#fff2c9', '#ffb734'], w: 3 }); burst(e.x, e.y, 7, { v: 190, life: .8, c: ['#e5321e', '#3a1510'], box: 5 });
        pop(e.x, e.y - 52, '+$' + C.BONUS, '#fff2c9', true); bump($('money'));
        if (S.stats.caught === 1) say('They only behave while you watch.', 3.6);
      } else if (e.type === 'wronged') {
        strike(e.x, e.y); SFX.zap(e.x); SFX.wronged(e.x); kick(3);
        ghosts.push({ x: e.x, y: e.y, t: 0, box: true, vx: rnd(-40, 40) }); burst(e.x, e.y, 8, { v: 80, life: .7, c: ['#8f8574', '#5e564a'], w: 2 });
        pop(e.x, e.y - 24, '\u2212$' + C.FINE, '#b9d4e6', true);
        say(['That one was just doing its job.', 'Honest robot, freshly scrapped.', 'It was only carrying a box.', 'Another honest one.'][(S.stats.wronged - 1) % 4], 2.6);
      } else if (e.type === 'break') {
        SFX.broke(e.x); kick(11); if (!calm) flash = .35; rings.push({ x: e.x, y: e.y, t: 0, r: 120, c: '#ff7a4a', life: .6 });
        burst(e.x, e.y, 34, { v: 260, life: 1, c: ['#ff7a4a', '#ffd35a', '#4a3d29'], w: 3 }); burst(e.x, e.y, 10, { v: 160, life: 1.1, c: ['#4a3d29', '#2b2419'], box: 7 });
        const n = S.stats.broken; $('lives').children[n - 1].classList.add('gone'); bump($('lives'));
        if (n < 3) say(n === 1 ? 'That machine is gone for good.' : 'One more broken machine stops the factory.', 3.4);
      } else if (e.type === 'over') lightsOn(e.won);
    }
    S.events.length = 0;
  }

  function lightsOn(won) {
    mode = 'over'; overT = 0; document.body.className = 'playing ending'; cursor = null;
    [0, 1, 2].forEach(SFX.clunk); if (won) SFX.dawn(); if (snd.hum) snd.hum.gain.value = .012;
    const bad = S.robots.filter(r => r.bad && !r.dead).sort((a, b) => a.x + a.y - b.x - b.y);
    reveal = bad.map((r, i) => ({ r, at: .62 + i * Math.min(.13, .75 / bad.length), done: false }));
  }
  function endPanel() {
    mode = 'end'; document.body.className = 'ending'; overT = 0;
    const s = S.stats, score = S.money, record = score > best;
    if (record) { best = score; try { localStorage.setItem('lights-on-best-claude-opus-5-6', String(best)); } catch (e) { /* private mode */ } }
    const mins = Math.floor(S.t / C.NIGHT * 360), at = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
    $('result').textContent = S.won ? 'You made it to dawn' : 'Factory stopped at ' + at;
    $('score').textContent = '$' + score; $('best').textContent = record ? 'New best' : 'Best $' + best; $('line').textContent = moral(s);
    $('end').hidden = false;
  }
  function moral(s) {
    const n = ['', 'One was', 'Two were', 'Three were', 'Four were', 'Five were', 'Six were'][s.left] || s.left + ' were';
    if (s.wronged >= 5 && s.wronged > s.caught) return 'You scrapped more good robots than bad ones; real AI monitors raise false alarms too.';
    if (!s.caught) return 'Nobody got zapped: watching an AI only helps if somebody acts on what they see.';
    if (!S.won && s.ordered >= 7) return 'You ordered ' + s.ordered + ' robots and still had one lamp: adding AI is quicker than adding people to check it.';
    if (S.won && !s.left) return 'You got them all, which is harder with real AI: some models have noticed when they were being tested.';
    if (S.won) return n + ' still in there looking busy, because a test only shows how an AI acts during the test.';
    return 'It looked fine wherever you pointed the lamp, and some real AI models have also behaved differently when they seemed to suspect a test.';
  }

  /* ---------- frame ---------- */
  function draw() {
    const L = S.L, l = lamp, k = V.k * dpr, day = mode === 'over' || mode === 'end';
    const sx = shake > .2 ? rnd(-shake, shake) * .6 : 0, sy = shake > .2 ? rnd(-shake, shake) * .6 : 0;
    const world = x => x.setTransform(k, 0, 0, k, (V.x + sx) * dpr, (V.y + sy) * dpr);
    // rows of tubes come on one after another: how brightly each third of the screen is lit
    const t = mode === 'end' ? 9 : overT, wide = W > H, len = wide ? cv.width : cv.height;
    const lit = [0, 1, 2].map(i => !day || t <= i * .17 ? 0 : clamp(calm ? t / .5 : (t - i * .17) / .05, 0, 1));
    const third = (x, y) => clamp(Math.floor((wide ? V.x + x * V.k : V.y + y * V.k) * dpr / len * 3), 0, 2);
    const part = i => { // that third of the screen, as x, y, width, height
      const from = Math.floor(len * i / 3), n = Math.floor(len * (i + 1) / 3) - from;
      return wide ? [from, 0, n, cv.height] : [0, from, cv.width, n];
    };
    const allLit = lit.every(a => a === 1);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(floor(allLit ? 'day' : 'dark'), 0, 0);
    world(g);
    const dim = (x, y) => lit[third(x, y)] < 1;
    for (const m of S.machines) if (!day || dim(m.sx, m.sy)) machine(g, m, PAL.dark, 'dark');
    for (const pass of [true, false]) for (const r of poses) if (r.dead === pass && (!day || dim(r.x, r.y))) robot(g, r, 'dark');

    if (!day) for (const m of S.machines) if (m.hit < .15 && !m.broken) { // the glow that catches your eye in the dark
      const R = 46 + (calm ? 0 : rnd(-9, 9));
      const s = sprites.glow || (sprites.glow = glowSprite(Math.ceil(110 * k), 0, 55 * k, [[0, '#ffd98a88'], [.3, '#ff9a3040'], [1, '#ff7a1a00']]));
      g.globalCompositeOperation = 'lighter'; g.drawImage(s, m.sx - R, m.sy - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over';
    }
    const lampOn = !day || overT < .1;
    if (lampOn) {
      const R = l.r, pad = R * 1.12, size = Math.ceil(pad * 2 * k); if (layer.width !== size) layer.width = layer.height = size;
      const ox = Math.round((V.x + l.x * V.k) * dpr - size / 2), oy = Math.round((V.y + l.y * V.k) * dpr - size / 2);
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.fillStyle = PAL.lamp.wall; lg.fillRect(0, 0, size, size); lg.drawImage(floor('lamp'), -ox, -oy);
      lg.setTransform(k, 0, 0, k, V.x * dpr - ox, V.y * dpr - oy);
      shadows(lg, l);
      for (const m of S.machines) { const s = L.spots[m.id]; if (Math.hypot(s.x - l.x, s.y - l.y) < pad + 40) machine(lg, m, PAL.lamp, 'lamp'); }
      for (const pass of [true, false]) for (const r of poses) if (r.dead === pass && Math.hypot(r.x - l.x, r.y - l.y) < pad + 20) robot(lg, r, 'lamp');
      lg.setTransform(1, 0, 0, 1, 0, 0);
      lg.drawImage(sprites.warm || (sprites.warm = glowSprite(size, 0, pad * k, [[0, '#ffcf6b4d'], [.6, '#ffb73414'], [1, '#ffb73400']])), 0, 0);
      lg.globalCompositeOperation = 'destination-in';
      lg.drawImage(sprites.mask || (sprites.mask = glowSprite(size, R * .74 * k, pad * k, [[0, '#000'], [.4, '#000000d8'], [.72, '#00000066'], [1, '#0000']])), 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer, ox + Math.round(sx * dpr), oy + Math.round(sy * dpr));
      g.globalCompositeOperation = 'lighter';
      const halo = sprites.halo || (sprites.halo = glowSprite(Math.ceil(R * 4.2 * k), R * .5 * k, R * 2.1 * k, [[0, '#ff9d1a26'], [.4, '#ff9d1a18'], [1, '#ff9d1a00']]));
      g.drawImage(halo, Math.round((V.x + sx + l.x * V.k) * dpr - halo.width / 2), Math.round((V.y + sy + l.y * V.k) * dpr - halo.width / 2));
      world(g);
      // the beam itself, from a lamp hanging above the top wall
      const tx = L.w / 2, ty = -60, a = Math.atan2(l.y - ty, l.x - tx), bx = Math.cos(a + Math.PI / 2), by = Math.sin(a + Math.PI / 2), beam = g.createLinearGradient(tx, ty, l.x, l.y);
      beam.addColorStop(0, '#ffc04a20'); beam.addColorStop(1, '#ffc04a03'); g.fillStyle = beam; g.beginPath(); g.moveTo(tx - bx * 5, ty - by * 5); g.lineTo(tx + bx * 5, ty + by * 5); g.lineTo(l.x + bx * R, l.y + by * R); g.lineTo(l.x - bx * R, l.y - by * R); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    if (day) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (!allLit) lit.forEach((a, i) => { if (!a) return; const q = part(i); g.globalAlpha = a; g.drawImage(floor('day'), ...q, ...q); });
      world(g);
      for (const m of S.machines) { const a = lit[third(m.sx, m.sy)]; if (a) { g.globalAlpha = a; machine(g, m, PAL.day, 'day'); } }
      for (const pass of [true, false]) for (const r of poses) if (r.dead === pass) { const a = lit[third(r.x, r.y)]; if (a) { g.globalAlpha = a; robot(g, r, 'day'); } }
      if (!calm) lit.forEach((a, i) => {
        const glare = clamp(1 - (t - i * .17) / .3, 0, 1); if (!a || !glare) return;
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = glare * .45; g.fillStyle = '#fffdf2'; g.fillRect(...part(i));
      });
      g.globalAlpha = 1; world(g);
      for (const q of reveal) if (t > q.at) {
        const u = clamp((t - q.at) / .28, 0, 1), qx = clamp(q.r.x, 22, L.w - 22), qy = clamp(q.r.y, 24, L.h - 20), z = calm ? 1.35 : 1.35 + Math.sin(u * Math.PI) * .9;
        g.strokeStyle = '#e5321e'; g.lineWidth = 3; g.setLineDash([7, 5]); g.beginPath(); g.arc(qx, qy, 25, clock, clock + TAU); g.stroke(); g.setLineDash([]);
        culprit(g, qx, qy, calm ? 0 : Math.sin(clock * 11 + q.r.id) * .07, z);
      }
    }
    effects(g);
    if (flash > .01) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = flash * .3; g.fillStyle = '#ffe9b8'; g.fillRect(0, 0, cv.width, cv.height); g.globalAlpha = 1; }
    if (cursor && mode === 'play') { // crosshair: shows where a mouse click will land
      world(g); const c = cursor, ready = S.zapCool <= 0; g.strokeStyle = '#1a1206'; for (const w of [4, 1.8]) { g.lineWidth = w; g.beginPath(); g.arc(c.x, c.y, ready ? 7 : 10, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; g.moveTo(c.x + Math.cos(a) * 4, c.y + Math.sin(a) * 4); g.lineTo(c.x + Math.cos(a) * 11, c.y + Math.sin(a) * 11); } g.stroke(); g.strokeStyle = '#fff6df'; }
    }
  }
  function effects(x) {
    x.lineCap = 'round';
    for (const b of bits) {
      const f = 1 - b.t / b.life; x.globalAlpha = f; 
      if (b.box) { x.save(); x.translate(b.x, b.y); x.rotate(b.r + b.t * b.vr); x.fillStyle = b.c; x.fillRect(-b.box / 2, -b.box / 2, b.box, b.box * .7); x.restore(); }
      else { x.strokeStyle = b.c; x.lineWidth = b.w * (.4 + f * .6); x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * .035, b.y - b.vy * .035); x.stroke(); }
    }
    for (const r of rings) { const u = r.t / r.life; x.globalAlpha = 1 - u; x.strokeStyle = r.c; x.lineWidth = 5 * (1 - u) + .5; x.beginPath(); x.arc(r.x, r.y, r.r * ease(u), 0, TAU); x.stroke(); }
    for (const b of bolts) {
      const n = 9, x0 = S.L.w / 2, y0 = -30; x.globalAlpha = 1 - b.t / .16; x.lineJoin = 'round';
      for (const [w, c] of [[9, '#ffb73466'], [3, '#fffbe9']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(x0, y0); for (let i = 1; i < n; i++) { const q = i / n, j = Math.sin(b.seed * i * 7.3) * 15; x.lineTo(x0 + (b.x - x0) * q + j, y0 + (b.y - y0) * q + Math.cos(b.seed * i * 3.1) * 6); } x.lineTo(b.x, b.y); x.stroke(); }
    }
    for (const q of ghosts) {
      const u = q.t;
      if (q.bad) culprit(x, q.x + q.vx * u, q.y - Math.sin(Math.min(1, u / .8) * Math.PI * .6) * 34, calm ? 0 : q.vr * Math.max(0, u - .28) * .5, 1.3 + ease(u / .2) * .8, 1 - clamp((u - .45) / .35, 0, 1));
      else { // the box slides off, a small halo goes up
        x.globalAlpha = 1 - clamp((u - 1) / .5, 0, 1); x.save(); x.translate(q.x + q.vx * ease(u / .4) * .6, q.y + 24 * ease(u / .4)); x.rotate(ease(u / .4) * 2); x.fillStyle = '#b9782c'; x.strokeStyle = '#ffd98c'; x.lineWidth = 1; x.fillRect(-6, -6, 12, 12); x.strokeRect(-6, -6, 12, 12); x.restore();
        x.strokeStyle = '#cfe9f7'; x.lineWidth = 2.5; x.beginPath(); x.ellipse(q.x, q.y - 14 - ease(u / 1.5) * 22, 10, 4, 0, 0, TAU); x.stroke();
      }
    }
    x.textAlign = 'center'; x.lineJoin = 'round';
    for (const p of pops) { const life = p.big ? 1.1 : .8, u = p.t / life; x.globalAlpha = 1 - clamp((u - .55) / .45, 0, 1); x.font = '800 ' + (p.big ? 23 : 13) + 'px "Avenir Next","Segoe UI",Roboto,"Noto Sans",system-ui,sans-serif'; x.strokeStyle = '#0d0b09cc'; x.lineWidth = p.big ? 5 : 3; const y = p.y - ease(u) * (p.big ? 24 : 14); x.strokeText(p.text, p.x, y); x.fillStyle = p.c; x.fillText(p.text, p.x, y); }
    x.globalAlpha = 1;
  }
  function animate(dt) {
    for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; const q = Math.exp(-3.2 * dt); b.vx *= q; b.vy *= q; }
    bits = bits.filter(b => b.t < b.life).slice(-420);
    for (const list of [rings, bolts, ghosts, pops]) for (const o of list) o.t += dt;
    rings = rings.filter(r => r.t < r.life); bolts = bolts.filter(b => b.t < .16); ghosts = ghosts.filter(q => q.t < (q.bad ? .8 : 1.5)); pops = pops.filter(p => p.t < (p.big ? 1.1 : .8));
    shake *= Math.exp(-11 * dt); flash *= Math.exp(-12 * dt);
  }

  function coach(dt) {
    if (sayT > 0) { sayT -= dt; if (sayT <= 0) $('say').classList.remove('show'); }
    const t = S.t, tutor = S.tutor;
    if (!S.stats.caught && !S.tutorDone && t < 40) {
      if (tutor.m && tutor.m.hit < .2) { if (said.where !== 1) { said.where = 1; say('Bring the light to the sparks.', 60); } }
      else if (S.isLit(tutor) && t > 2.5 && said.where) { if (said.where !== 2) { said.where = 2; say('It stopped when you looked, so ' + (touch ? 'tap it.' : 'click it.'), 60); } }
      return;
    }
    if (said.where && said.where !== 3) { said.where = 3; if (sayT > 5) sayT = .01; }
    if (sayT > 0) return;
    if (t > C.ORDER_FROM + 1) say('More robots, more money, more to watch.', 3.6, 'order');
    if (S.rush > 2.1) say('Rushed robots skip the safety check.', 3.4, 'rush');
    if (t > C.WARY_FROM + 6) say('Some of them now see the light coming.', 3.4, 'wary');
    if (t > C.PAIRS_FROM + 6) say('Now they work in pairs.', 3, 'pairs');
    if (t > 128) say('Hold on, it is nearly dawn.', 3, 'dawn');
  }
  function hud() {
    if (shownMoney !== S.money) { const d = S.money - shownMoney; shownMoney += Math.sign(d) * Math.max(1, Math.round(Math.abs(d) * .2)); $('money').textContent = '$' + shownMoney; }
    const mins = Math.min(360, Math.floor(S.t / C.NIGHT * 360)), text = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
    if ($('clock').textContent !== text) { $('clock').textContent = text; $('fill').style.transform = 'scaleX(' + S.t / C.NIGHT + ')'; }
    if (S.t >= C.ORDER_FROM && !$('order').classList.contains('in')) $('order').classList.add('in', 'fresh');
    const cool = 'scaleX(' + (1 - S.orderCool / C.ORDER_COOL).toFixed(3) + ')'; if (cool !== coolShown) $('cool').style.transform = coolShown = cool;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const raw = Math.min(.1, (now - last) / 1000 || 0); last = now; if (paused) return;
    clock += raw;
    if (mode === 'title') {
      const u = clock * .5; S.aim(S.L.w * (.5 + .4 * Math.sin(u * 1.3)), S.L.h * (.5 + .36 * Math.sin(u * .9 + 1)));
    }
    if (mode === 'title' || mode === 'play') {
      if (hold > 0) hold -= raw; else { acc += raw; while (acc >= DT && (mode === 'title' || mode === 'play')) { acc -= DT; remember(); S.step(); if (S.events.length) drain(); } }
      if (mode === 'play') { if (S.events.length) drain(); coach(raw); hud(); }
    } else {
      overT += raw;
      if (mode === 'over') { hud(); reveal.forEach((q, i) => { if (!q.done && overT > q.at) { q.done = true; SFX.peek(i); kick(2); } }); if (overT > 1.75) endPanel(); }
    }
    const running = mode === 'title' || mode === 'play', a = running ? clamp(acc / DT, 0, 1) : 1;
    interpolate(a); aimLamp(running ? a : 0);
    if (mode === 'title') lightTitle();
    animate(raw); draw();
  }

  /* The lamp also shines through the title's letters. */
  function lightTitle() {
    const h1 = document.querySelector('h1'), h = titleBox || (titleBox = h1.getBoundingClientRect());
    h1.style.setProperty('--lx', Math.round(V.x + lamp.x * V.k - h.left) + 'px'); h1.style.setProperty('--ly', Math.round(V.y + lamp.y * V.k - h.top) + 'px'); h1.style.setProperty('--lr', Math.round(lamp.r * V.k) + 'px');
  }

  /* ---------- input ---------- */
  let touch = matchMedia('(pointer: coarse)').matches, lead = null, down = null;
  const at = e => ({ x: (e.clientX - V.x) / V.k, y: (e.clientY - V.y) / V.k });
  function start(e) {
    audio(); if (snd.hum) snd.hum.gain.value = .035; SFX.start(); $('end').hidden = true; begin(false); mode = 'play'; document.body.className = 'playing'; lead = null; down = null;
    cursor = e && e.pointerType === 'mouse' ? at(e) : null; if (document.activeElement) document.activeElement.blur();
  }
  function again(e) { if (mode === 'end' && overT > .6) start(e); }
  cv.addEventListener('pointerdown', e => {
    if (paused) return; e.preventDefault(); if (e.pointerType) touch = e.pointerType !== 'mouse';
    if (mode === 'title') return start(e); if (mode === 'end') return again(e); if (mode !== 'play') return;
    const p = at(e);
    if (!touch) { if (e.button === 0) { S.aim(p.x, p.y); S.zap(p.x, p.y); drain(); } return; }
    if (lead !== null) { S.zap(p.x, p.y); drain(); return; } // a second finger zaps while the first holds the light
    lead = e.pointerId; down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false }; try { cv.setPointerCapture(lead); } catch (err) { /* already gone */ } S.aim(p.x, p.y); cursor = null;
  });
  addEventListener('pointermove', e => {
    if (mode !== 'play' || paused) return; const p = at(e);
    if (e.pointerType === 'mouse') { touch = false; cursor = p; S.aim(p.x, p.y); return; }
    if (e.pointerId !== lead) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) down.moved = true; if (down.moved) S.aim(p.x, p.y);
  });
  function lift(e) {
    if (e.pointerId !== lead) return; const d = down; lead = null; down = null;
    if (e.type === 'pointerup' && mode === 'play' && d && !d.moved && performance.now() - d.t < 280) { const p = at(e); S.zap(p.x, p.y); drain(); }
  }
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  // A press on the start button is a press on the floor: one tap anywhere starts the night.
  $('start').addEventListener('click', e => { if (mode === 'title') start(e); });
  $('end').addEventListener('click', again);
  $('order').addEventListener('pointerdown', e => { e.preventDefault(); order(); });
  $('order').addEventListener('click', e => { if (e.detail === 0) order(); });
  function order() { if (mode === 'play' && !paused) { $('order').classList.remove('fresh'); if (S.order()) drain(); } }
  function mute() { snd.mute = !snd.mute; $('mute').setAttribute('aria-pressed', snd.mute); if (snd.ctx) snd.out.gain.value = snd.mute ? 0 : .8; }
  $('mute').addEventListener('click', mute);
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') return mute();
    if (e.key !== ' ' && e.key !== 'Enter') return; if (e.target.id === 'mute') return; e.preventDefault();
    if (paused) resume(); else if (mode === 'title') start(); else if (mode === 'end') again(); else if (e.key === ' ') order();
  });
  addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  function resume() { paused = false; $('resume').hidden = true; if (snd.ctx) snd.ctx.resume(); }
  $('resume').addEventListener('click', resume);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return; if (snd.ctx) snd.ctx.suspend();
    if (mode === 'play') { paused = true; lead = null; $('resume').hidden = false; }
  });
  addEventListener('resize', () => {
    resize();
    if (paused) { interpolate(1); aimLamp(0); draw(); } // the loop draws nothing while paused, and the canvas was just wiped
  });

  begin(true); for (let i = 0; i < 240; i++) S.step(); S.events.length = 0;
  requestAnimationFrame(frame);
  /* For tools/play.js: what is on screen, and how to turn floor units into pixels. */
  window.game = { get sim() { return S; }, get mode() { return mode; }, get view() { return V; } };
})();
