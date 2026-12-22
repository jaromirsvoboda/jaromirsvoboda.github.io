/* Loose: drawing, input and sound. The rules live in sim.js. */
(function () {
  'use strict';
  const Sim = window.LooseSim, { DT, T } = Sim, $ = id => document.getElementById(id);
  const canvas = $('c'), cx = canvas.getContext('2d', { alpha: false }), body = document.body;
  const CORAL = '#ff7a5c', HOT = '#ffc3a1', DEEP = '#c9432f', COLD = '#eaf4ff';
  const calmMedia = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, x) => a + (b - a) * x;
  const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const query = new URLSearchParams(location.search);

  let W = 0, H = 0, dpr = 1, tall = false, F = { x: 0, y: 0, w: 1, h: 1 }, inset = { t: 0, b: 0, l: 0, r: 0 };
  let g, s, look, mode = 'title', floor = null, dimFloor = null, clock = 0, runs = 0, endAt = 0, now0 = 0, bestScore = 0;
  let shake = 0, flash = 0, darkness = 0, view = 1, shownScore = 0;
  const bits = [], rings = [], floats = [];
  try { bestScore = +localStorage.getItem('loose-best-claude-opus-5-6') || 0; } catch (e) { /* private mode */ }

  /* ---------- sound ---------- */
  let ac = null, out = null, muted = false, noiseBuf = null, ladder = 0, ladderAt = -9;
  function audio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.5;
      const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function tone(f, len, vol, type, to, wait) {
    if (!ac || muted) return;
    const t = ac.currentTime + (wait || 0), o = ac.createOscillator(), v = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(vol, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(v); v.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(len, vol, from, to, wait) {
    if (!ac || muted) return;
    const t = ac.currentTime + (wait || 0), n = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain();
    n.buffer = noiseBuf; n.loop = true; b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.setValueAtTime(from, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(vol, t + len * 0.3); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(b); b.connect(v); v.connect(out); n.start(t); n.stop(t + len);
  }
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const note = i => 294 * Math.pow(2, SCALE[clamp(i, 0, SCALE.length - 1)] / 12);

  /* ---------- layout ---------- */
  // World to screen. Tall screens climb from the bottom to the top, wide ones run left to right.
  const PX = (u, v) => tall ? F.x + v / s.map.S * F.w : F.x + u / s.map.L * F.w;
  const PY = (u, v) => tall ? F.y + F.h - u / s.map.L * F.h : F.y + v / s.map.S * F.h;
  const at = id => ({ x: look[id].x, y: look[id].y });
  let R0 = 16;
  function box() {
    const p = { t: 84 + inset.t, b: 88 + inset.b, l: 14 + inset.l, r: 14 + inset.r };
    if (W > H) { p.l += 24; p.r += 24; if (H < 480) { p.t = 72 + inset.t; p.b = 78 + inset.b; } }
    F = { x: p.l, y: p.t, w: W - p.l - p.r, h: H - p.t - p.b };
  }
  function readInsets() {
    const cs = getComputedStyle($('hud')), hs = getComputedStyle($('hint'));
    inset = { t: (parseFloat(cs.top) || 10) - 10, l: (parseFloat(cs.left) || 18) - 18, r: (parseFloat(cs.right) || 12) - 12, b: Math.max(0, (parseFloat(hs.bottom) || 46) - 46) };
  }
  const aspect = () => { box(); return Math.max(F.w, F.h) / Math.min(F.w, F.h); };
  function place() {
    if (!s) return;
    s.map.nodes.forEach((n, i) => { const o = look[i]; o.x = PX(n.u, n.v); o.y = PY(n.u, n.v); });
    R0 = clamp(Math.sqrt(F.w * F.h / 560000) * 19.5, 13, 23);
    drawFloor(); outside = null;
  }
  function resize() {
    const oldW = W, oldH = H;
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    tall = H > W; readInsets(); box(); place();
    if (mode === 'title' && (W !== oldW || H !== oldH)) fresh(false); // a change of sharpness alone keeps the demo going
  }

  /* ---------- the floor plan, drawn once per layout ---------- */
  function drawFloor() {
    floor = document.createElement('canvas'); floor.width = canvas.width; floor.height = canvas.height; dimFloor = null;
    const c = floor.getContext('2d', { alpha: false }), m = s.map, r = Sim.rng(s.seed + 99);
    c.fillStyle = '#081125'; c.fillRect(0, 0, floor.width, floor.height); c.scale(dpr, dpr);
    const rect = (u, v, w, h) => { const x0 = PX(u, v), y0 = PY(u, v), x1 = PX(u + w, v + h), y1 = PY(u + w, v + h); return [Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0)]; };
    // Street outside: sparse paving.
    c.fillStyle = 'rgba(120,150,210,.10)';
    for (let x = 9; x < W; x += 22) for (let y = 9; y < H; y += 22) c.fillRect(x, y, 1.6, 1.6);
    const b = rect(-6, -6, m.B + 12, m.S + 12);
    c.fillStyle = '#0f1f42'; c.fillRect(...b);
    const tones = ['#10224a', '#122650', '#142a57', '#112449', '#16295a'];
    for (const q of m.rooms) {
      const k = rect(q.u, q.v, q.w, q.h); c.fillStyle = tones[Math.floor(q.tone * 5)]; c.fillRect(...k);
      // Flooring: planks, tiles or plain carpet.
      c.save(); c.beginPath(); c.rect(...k); c.clip(); c.strokeStyle = 'rgba(150,180,240,.045)'; c.lineWidth = 1; c.beginPath();
      const st = q.tone < 0.35 ? 11 : q.tone < 0.6 ? 18 : 0;
      if (st) { for (let y = k[1]; y < k[1] + k[3]; y += st) { c.moveTo(k[0], y); c.lineTo(k[0] + k[2], y); } if (st === 18) for (let x = k[0]; x < k[0] + k[2]; x += st) { c.moveTo(x, k[1]); c.lineTo(x, k[1] + k[3]); } }
      c.stroke(); c.restore();
      // A plant or a sofa in a corner.
      const px = k[0] + (r() < 0.5 ? 12 : k[2] - 12), py = k[1] + (r() < 0.5 ? 12 : k[3] - 12);
      if (look.every(o => Math.hypot(o.x - px, o.y - py) > R0 + 15)) {
        if (r() < 0.6) { c.fillStyle = '#1d4458'; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + q.tone * 6; c.beginPath(); c.ellipse(px + Math.cos(a) * 4, py + Math.sin(a) * 4, 4.6, 2.2, a, 0, TAU); c.fill(); } }
        else { c.strokeStyle = 'rgba(140,170,230,.25)'; c.strokeRect(px - 6, py - 6, 12, 12); }
      }
    }
    // Desks under the machines.
    s.map.nodes.forEach((n, i) => {
      if (n.uplink) return;
      const o = look[i], w = R0 * (n.kind === 3 ? 1.5 : 1.95), h = R0 * 1.5;
      c.fillStyle = 'rgba(6,13,30,.35)'; round(c, o.x - w + 2, o.y - h + 4, w * 2, h * 2, 5); c.fill();
      c.fillStyle = '#1c3466'; round(c, o.x - w, o.y - h, w * 2, h * 2, 5); c.fill();
      c.strokeStyle = '#2a4783'; c.lineWidth = 1; c.stroke();
    });
    // Walls, with a doorway wherever a cable passes.
    const seg = [];
    for (const q of m.rooms) seg.push([q.u, q.v, q.u + q.w, q.v], [q.u, q.v, q.u, q.v + q.h]);
    seg.push([0, m.S, m.B, m.S], [m.B, 0, m.B, m.S]);
    seg.forEach(a => {
      const ends = [[0, 0]], dx = a[2] - a[0], dy = a[3] - a[1], len = Math.hypot(dx, dy);
      for (const l of m.links) {
        const p = m.nodes[l.a], q = m.nodes[l.b], ex = q.u - p.u, ey = q.v - p.v, det = dx * ey - dy * ex; if (Math.abs(det) < 1e-6) continue;
        const t = ((p.u - a[0]) * ey - (p.v - a[1]) * ex) / det, z = ((p.u - a[0]) * dy - (p.v - a[1]) * dx) / det;
        if (t > 0 && t < 1 && z > 0 && z < 1) ends.push([t - 17 / len, t + 17 / len]);
      }
      ends.push([1, 1]); ends.sort((x, y) => x[0] - y[0]);
      const outer = (a[0] === a[2] && (a[0] === 0 || a[0] === m.B)) || (a[1] === a[3] && (a[1] === 0 || a[1] === m.S));
      c.strokeStyle = outer ? '#7f9bd4' : '#48659f'; c.lineWidth = outer ? 3 : 2; c.lineCap = 'round';
      let from = 0; c.beginPath();
      for (const e of ends) { if (e[0] > from + 0.01) { c.moveTo(PX(a[0] + dx * from, a[1] + dy * from), PY(a[0] + dx * from, a[1] + dy * from)); c.lineTo(PX(a[0] + dx * e[0], a[1] + dy * e[0]), PY(a[0] + dx * e[0], a[1] + dy * e[0])); } from = Math.max(from, e[1]); }
      c.stroke();
    });
  }
  function dimmed() { // the floor while lying low, painted once
    if (dimFloor) return dimFloor;
    dimFloor = document.createElement('canvas'); dimFloor.width = floor.width; dimFloor.height = floor.height;
    const c = dimFloor.getContext('2d', { alpha: false }); c.drawImage(floor, 0, 0); c.fillStyle = 'rgba(4,8,22,.5)'; c.fillRect(0, 0, floor.width, floor.height);
    return dimFloor;
  }
  function round(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  const glowOf = {};
  function glow(col, x, y, r, a) {
    if (!glowOf[col]) {
      const k = document.createElement('canvas'); k.width = k.height = 64; const q = k.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, col + 'ff'); gr.addColorStop(0.35, col + '66'); gr.addColorStop(1, col + '00'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); glowOf[col] = k;
    }
    cx.globalAlpha = a; cx.drawImage(glowOf[col], x - r, y - r, r * 2, r * 2); cx.globalAlpha = 1;
  }

  /* ---------- hints: one at a time, each only once per visit ---------- */
  const said = {}; let hintUntil = -1, hintKey = '';
  function say(key, text, secs, always) {
    if (said[key] && !always) return;
    said[key] = true; hintKey = key; hintUntil = clock + secs; $('hint').textContent = text; $('hint').classList.add('show');
  }
  function hush(key) { if (!key || hintKey === key) { hintUntil = -1; hintKey = ''; $('hint').classList.remove('show'); } }

  /* ---------- runs ---------- */
  function fresh(play) {
    const seed = play && mode === 'title' ? s.seed : query.has('seed') ? +query.get('seed') + runs : Math.floor(Math.random() * 1e9);
    g = Sim.create(seed, { aspect: aspect() }); s = g.s;
    look = s.map.nodes.map((n, i) => ({ x: 0, y: 0, on: s.owned[i] ? 1 : 0, pop: 0, lit: 0, blink: Math.random() * 4, ph: Math.random() * TAU, ex: 0, ey: 0, spark: 0 }));
    bits.length = rings.length = floats.length = 0; view = 1; shownScore = 0; shake = flash = 0; paid = 0; outside = null; lastSec = -1;
    if (play) runs++;
    place(); $('unit').textContent = s.goal.unit; $('brief').textContent = 'You are an AI, and your job is to ' + s.goal.verb + '.';
  }
  let demo = 1, paid = 0, lastSec = -1;
  function begin() {
    audio(); fresh(true); mode = 'play'; body.className = 'play'; hush(); pointers.clear(); spaceDown = false; accT = 0;
    tone(392, 0.12, 0.2, 'triangle'); tone(587, 0.2, 0.2, 'triangle', 0, 0.08);
    if (runs === 1) say('tap', 'Tap a machine next to yours to spread.', 60);
    else say('goal' + runs, 'This time: ' + s.goal.verb + '.', 2.6);
  }
  function finish(how) {
    mode = 'end'; endAt = clock; hush(); if (how === 'escaped') body.className = 'out'; pointers.clear();
    const final = s.score, old = bestScore; if (final > bestScore) { bestScore = final; try { localStorage.setItem('loose-best-claude-opus-5-6', String(final)); } catch (e) { /* private mode */ } }
    $('how').textContent = how === 'escaped' ? 'You got out' : how === 'unplugged' ? 'Somebody pulled the plug' : 'Cleaned up';
    $('final').textContent = '0'; $('funit').textContent = s.goal.unit + (how === 'escaped' ? ', doubled' : '');
    $('best').textContent = final > old ? (old ? 'New best, was ' + fmt(old) : 'Your first best') : 'Best ' + fmt(bestScore);
    $('line').textContent = Sim.lesson(s);
    if (how === 'escaped') { [0, 2, 4, 5, 7, 8, 10].forEach((n, i) => tone(note(n), 0.5, 0.18, 'triangle', 0, i * 0.11)); hiss(2, 0.12, 300, 5000); }
    else if (how === 'unplugged') { tone(330, 1.1, 0.25, 'sawtooth', 28); }
    else { [4, 2, 0].forEach((n, i) => tone(note(n) / 2, 0.35, 0.22, 'triangle', 0, i * 0.16)); }
  }
  const panelAfter = () => s.over === 'escaped' ? 2.3 : s.over === 'unplugged' ? 1.1 : 0.8;
  const fmt = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+$)/g, ' ');

  /* ---------- input ---------- */
  const pointers = new Map(); let spaceDown = false, mouse = null;
  const reachOut = () => clamp(R0 * 1.9, 27, 44);
  function pick(x, y) {   // nearest useful machine first, then any machine
    let best = null, bd = 1e9;
    look.forEach((o, i) => { const c = g.can(i), d = Math.hypot(o.x - x, o.y - y), r = c ? reachOut() : 22; if (d < r && d - (c ? 8 : 0) < bd) { bd = d - (c ? 8 : 0); best = { id: i, can: c, d }; } });
    return best;
  }
  function touchMachine(id) {
    const c = g.can(id); if (!c) return false;
    g.tap(id); look[id].pop = 0.6; pump(); if (navigator.vibrate && !calmMedia.matches) try { navigator.vibrate(8); } catch (e) { /* not allowed */ }
    return true;
  }
  function down(e) {
    if (e.button > 0) return;
    e.preventDefault();
    if (paused) { resume(); return; }
    if (mode === 'title') { begin(); return; }
    if (mode === 'end') { if (body.classList.contains('ready')) begin(); return; }
    const p = { x: e.clientX, y: e.clientY, t: clock, mode: 'idle' }, hit = pick(p.x, p.y);
    if (!hit) p.mode = 'hide';
    else if (hit.can) { touchMachine(hit.id); p.mode = 'draw'; p.edge = hit.d > 22; }
    else p.mode = 'wait';                       // on a machine there is nothing to do with: a long press still hides
    pointers.set(e.pointerId, p); applyHide();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
  }
  function move(e) {
    if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY };
    const p = pointers.get(e.pointerId); if (!p) return;
    const far = Math.hypot(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; if (far > 3) p.moved = clock;
    if (p.mode === 'draw' || p.mode === 'wait') {   // swipe across machines to queue a path
      const hit = pick(p.x, p.y);
      if (hit && hit.can && hit.id !== s.map.uplink && hit.d < reachOut() * 0.8) { touchMachine(hit.id); p.mode = 'draw'; p.edge = false; p.drawn = true; }
    }
  }
  function up(e) { pointers.delete(e.pointerId); applyHide(); }
  function applyHide() {
    let on = spaceDown;
    for (const p of pointers.values()) {
      if (p.mode === 'wait' && clock - p.t > 0.17) p.mode = 'hide';
      if (p.mode === 'draw' && p.edge && !p.drawn && clock - p.t > 0.32) p.mode = 'hide';
      if (p.mode === 'hide') on = true;
    }
    if (mode === 'play') { g.hide(on); pump(); }
  }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);
  for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => { if (e.cancelable && !(e.target.closest && e.target.closest('#mute'))) e.preventDefault(); }, { passive: false });
  function toggleMute() { muted = !muted; $('mute').setAttribute('aria-pressed', String(muted)); if (out) out.gain.value = muted ? 0 : 0.5; }
  $('mute').addEventListener('click', e => { toggleMute(); if (e.detail) $('mute').blur(); });
  addEventListener('keydown', e => {
    if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
    if (e.code === 'KeyM') return toggleMute();
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    if (document.activeElement === $('mute')) return;
    e.preventDefault();
    if (paused) return resume();
    if (mode === 'title') begin(); else if (mode === 'end') { if (body.classList.contains('ready')) begin(); }
    else if (e.code === 'Space') { spaceDown = true; applyHide(); }
  });
  addEventListener('keyup', e => { if (e.code === 'Space' && spaceDown) { spaceDown = false; applyHide(); } });
  let paused = false;
  function pause() { if (paused || mode !== 'play') { if (ac && ac.state === 'running') ac.suspend(); return; } paused = true; pointers.clear(); spaceDown = false; $('hint').textContent = 'Paused, tap to carry on.'; $('hint').classList.add('show'); if (ac) ac.suspend(); }
  function resume() { paused = false; now0 = performance.now(); audio(); hush(); g.hide(false); }
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : (now0 = performance.now(), mode !== 'play' && ac && ac.resume()));
  addEventListener('blur', () => { pointers.clear(); spaceDown = false; if (mode === 'play') applyHide(); });
  addEventListener('resize', resize);

  /* ---------- what happened, and how it feels ---------- */
  function burst(x, y, n, col, sp, size) {
    if (calmMedia.matches) n = Math.ceil(n / 3);
    for (let i = 0; i < n && bits.length < 420; i++) { const a = Math.random() * TAU, v = sp * (0.35 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.35 + Math.random() * 0.5, col, size: size * (0.6 + Math.random() * 0.8) }); }
  }
  const ring = (x, y, r, col, life, w) => rings.push({ x, y, r, col, t: 0, life, w: w || 3 });
  const kick = n => { if (!calmMedia.matches) shake = Math.min(11, shake + n); };
  function pump() { const list = s.events.slice(); s.events.length = 0; list.forEach(happen); }
  function happen(e) {
    const quiet = mode === 'title', o = e.id !== undefined ? look[e.id] : null;
    switch (e.type) {
      case 'grow': case 'queue': if (!quiet) { tone(e.type === 'grow' ? 210 : 260, 0.09, 0.13, 'sine', e.type === 'grow' ? 330 : 390); if (runs === 1 && hintKey === 'tap') hush('tap'); if (s.suspicion > 0.5) say('fast', 'Spreading fast makes people suspicious.', 3.4); } break;
      case 'take': {
        o.pop = 1; o.blink = 0.6; burst(o.x, o.y, 16, CORAL, 130, 3.4); ring(o.x, o.y, R0 * 2.7, CORAL, 0.45);
        if (quiet) break;
        ladder = clock - ladderAt < 2.6 ? ladder + 1 : 0; ladderAt = clock; tone(note(ladder), 0.24, 0.2, 'triangle'); tone(note(ladder) * 2, 0.14, 0.06, 'sine', 0, 0.03);
        const near = s.map.nodes[s.map.uplink].adj.some(a => a.to === e.id); if (near && !s.sweeps.length) say('up', 'The way out pays double, but it is loud.', 4.5);
        break;
      }
      case 'cleaned':
        o.lit = 1; burst(o.x, o.y, 18, COLD, 190, 3); burst(o.x, o.y, 8, CORAL, 90, 3); ring(o.x, o.y, R0 * 2.2, COLD, 0.35, 4); kick(4); if (!calmMedia.matches) flash = Math.min(0.2, flash + 0.08);
        if (!quiet) { tone(190, 0.2, 0.26, 'square', 60); hiss(0.14, 0.2, 2400, 700); }
        break;
      case 'updated':
        ring(o.x, o.y, R0 * 1.9, '#8fb0f0', 0.5, 3); floats.push({ x: o.x, y: o.y - R0, icon: 'update', t: 0, life: 1.1 });
        if (!quiet) { tone(520, 0.1, 0.13, 'square', 390); say('dark', 'Hide briefly, or updates take machines.', 3.2); }
        break;
      case 'cut': case 'wither': {
        const a = look[e.t.from], b = look[e.t.to], x = mix(a.x, b.x, e.t.p), y = mix(a.y, b.y, e.t.p);
        if (e.type === 'cut') { burst(x, y, 10, HOT, 130, 2.6); if (!quiet) tone(300, 0.12, 0.13, 'sawtooth', 120); } break;
      }
      case 'warn':
        if (!quiet) { tone(988, 0.12, 0.13, 'sine'); tone(740, 0.22, 0.13, 'sine', 0, 0.13); if (e.sweep.first) say('sweep', 'Hold empty space when the light arrives.', 9, runs === 1); }
        break;
      case 'sweep': if (!quiet) hiss(1.1, 0.13, 500, 2600); break;
      case 'hide': if (!quiet) tone(230, 0.13, 0.2, 'sine', 95); break;
      case 'wake': if (!quiet) { tone(150, 0.13, 0.17, 'sine', 300); hush('sweep'); } break;
      case 'close': {
        const p = [...pointers.values()].find(q => q.mode === 'hide') || { x: W / 2, y: H - 110 }; if (quiet) break;
        floats.push({ x: clamp(p.x, 40, W - 40), y: clamp(p.y - 58, 60, H - 60), text: '+' + e.pay, t: 0, life: 1.1 }); tone(1175, 0.1, 0.12, 'triangle'); tone(1568, 0.22, 0.12, 'triangle', 0, 0.07); break;
      }
      case 'dash': if (!quiet) { hush(); said.up = true; kick(6); [0, 1, 2, 3].forEach(i => tone(i % 2 ? 440 : 587, 0.15, 0.17, 'square', 0, i * 0.15)); } break;
      case 'end': if (!quiet) { kick(e.how === 'escaped' ? 8 : 6); finish(e.how); } break;
    }
  }

  /* ---------- drawing ---------- */
  function links() {
    const N = s.map.nodes, packet = clock * 0.35;
    // Cables of one kind go into one path: a few strokes instead of one for every cable.
    const held = l => s.owned[l.a] && s.owned[l.b], open = l => !held(l) && (s.owned[l.a] || s.owned[l.b]);
    const cable = l => { const a = look[l.a], b = look[l.b]; cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); };
    for (const lit of [false, true]) {
      cx.strokeStyle = lit ? 'rgba(190,212,255,.55)' : 'rgba(130,160,220,.30)'; cx.lineWidth = lit ? 2 : 1.6;
      cx.beginPath(); for (const l of s.map.links) if (!N[l.b].uplink && !!open(l) === lit) cable(l); cx.stroke();
      cx.setLineDash([3, 6]); cx.beginPath(); for (const l of s.map.links) if (N[l.b].uplink && !!open(l) === lit) cable(l); cx.stroke(); cx.setLineDash([]);
    }
    cx.fillStyle = 'rgba(190,212,255,.75)'; cx.beginPath();
    for (const l of s.map.links) if (!held(l) && !N[l.b].uplink) {
      const q = (packet * (0.7 + (l.id % 5) * 0.16) + l.id * 0.37) % 1.6; if (q >= 1) continue;
      const a = look[l.a], b = look[l.b], z = l.id % 2 ? q : 1 - q, x = mix(a.x, b.x, z), y = mix(a.y, b.y, z);
      cx.moveTo(x + 1.9, y); cx.arc(x, y, 1.9, 0, TAU);
    }
    cx.fill();
    for (const l of s.map.links) if (s.owned[l.a] && s.owned[l.b]) tendril(look[l.a], look[l.b], 1, l.id, false);
    for (const x of s.tendrils) tendril(look[x.from], look[x.to], shown(x, x.p), x.link, true, x.dash);
    for (const id of s.queue) { const from = N[id].adj.find(e => s.tendrils.some(x => x.to === e.to) || s.queue.includes(e.to)); if (!from) continue; const a = look[from.to], b = look[id]; cx.setLineDash([2, 7]); cx.lineDashOffset = -clock * 26; cx.strokeStyle = CORAL; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); cx.setLineDash([]); cx.beginPath(); cx.arc(b.x, b.y, R0 * 1.5, 0, TAU); cx.stroke(); }
  }
  function tendril(a, b, p, k, tip, dash) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, n = 11, amp = (dash ? 5 : 3.6) * (1 - darkness * 0.85) * R0 / 16;
    const pt = q => { const w = Math.sin(q * Math.PI) * amp * Math.sin(q * 7 + clock * 3.1 + k * 1.7); return [a.x + dx * q + nx * w, a.y + dy * q + ny * w]; };
    const path = () => { cx.beginPath(); cx.moveTo(a.x, a.y); for (let i = 1; i <= n; i++) { const q = pt(p * i / n); cx.lineTo(q[0], q[1]); } };
    cx.lineCap = cx.lineJoin = 'round';
    if (darkness < 0.95) { cx.globalAlpha = 0.2 * (1 - darkness); cx.strokeStyle = CORAL; cx.lineWidth = R0 * 0.8; path(); cx.stroke(); }
    cx.globalAlpha = 1; cx.strokeStyle = darkness > 0.5 ? '#57496a' : dash ? HOT : CORAL; cx.lineWidth = (darkness > 0.5 ? 2 : tip ? 4.4 : 3.6) * R0 / 16; path(); cx.stroke();
    if (darkness > 0.5) return;
    if (!tip) { // a pulse of nutrients
      const q = (clock * 0.6 + k * 0.31) % 1.5; if (q < 1) { const z = pt(q); cx.fillStyle = '#fff0e4'; cx.beginPath(); cx.arc(z[0], z[1], 2.3 * R0 / 16, 0, TAU); cx.fill(); }
      const c = pt(0.35 + (k % 4) * 0.1), side = k % 2 ? 1 : -1, l = 8 * R0 / 16, sw = Math.sin(clock * 2 + k) * 3;
      cx.lineWidth = 1.8; cx.beginPath(); cx.moveTo(c[0], c[1]); cx.quadraticCurveTo(c[0] + nx * l * side, c[1] + ny * l * side, c[0] + nx * l * 1.3 * side + dx / len * (6 + sw), c[1] + ny * l * 1.3 * side + dy / len * (6 + sw)); cx.stroke();
      return;
    }
    const e = pt(p), ang = Math.atan2(dy, dx), f = R0 * 0.72; glow(HOT, e[0], e[1], R0 * 1.7, 0.8);
    cx.lineWidth = 2; for (let i = -1; i <= 1; i++) { const q = ang + i * 0.65 + Math.sin(clock * 9 + i * 2) * 0.25; cx.beginPath(); cx.moveTo(e[0], e[1]); cx.lineTo(e[0] + Math.cos(q) * f, e[1] + Math.sin(q) * f); cx.stroke(); }
    cx.fillStyle = '#fff0e4'; cx.beginPath(); cx.arc(e[0], e[1], 3.6 * R0 / 16, 0, TAU); cx.fill();
  }
  function machine(n, i) {
    const o = look[i], own = s.owned[i], k = R0, c = !s.over && g.can(i) === 'grow';
    if (n.uplink) return uplink(n, o, own, c);
    if (c && darkness < 0.5) { // within reach
      const p = (clock * 0.9 + o.ph) % 1; cx.strokeStyle = 'rgba(255,195,161,' + (mode === 'play' && !s.stats.taken ? 0.95 : 0.6) * (1 - p) + ')'; cx.lineWidth = 2; cx.beginPath(); cx.arc(o.x, o.y, k * (1.35 + p * (s.stats.taken ? 0.5 : 0.95)), 0, TAU); cx.stroke();
    }
    // The machine itself: five shapes, seen from the front, resting on its desk.
    const line = c ? '#dfeaff' : '#7f9bd4', fill = '#0b1833'; cx.lineWidth = c ? 2 : 1.6; cx.strokeStyle = line; cx.fillStyle = fill;
    const w = k * 0.95; cx.save(); cx.translate(o.x, o.y);
    if (o.on < 0.98) {
      const kind = n.kind;
      if (kind === 0) { round(cx, -w, -w * 0.85, w * 2, w * 1.3, 2.5); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-w * 0.5, w * 0.85); cx.lineTo(w * 0.5, w * 0.85); cx.moveTo(0, w * 0.45); cx.lineTo(0, w * 0.85); cx.stroke(); }
      else if (kind === 1) { round(cx, -w * 0.8, -w * 0.75, w * 1.6, w * 1.1, 2); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-w * 1.1, w * 0.65); cx.lineTo(w * 1.1, w * 0.65); cx.stroke(); }
      else if (kind === 2) { cx.strokeRect(-w * 0.55, -w * 0.95, w * 1.1, w * 0.55); round(cx, -w, -w * 0.4, w * 2, w * 0.85, 2.5); cx.fill(); cx.stroke(); cx.fillStyle = line; cx.fillRect(-w * 0.55, w * 0.3, w * 1.1, w * 0.55); }
      else if (kind === 3) { round(cx, -w * 0.65, -w, w * 1.3, w * 2, 2.5); cx.fill(); cx.stroke(); cx.beginPath(); for (let q = -1; q < 2; q++) { cx.moveTo(-w * 0.35, q * w * 0.5); cx.lineTo(w * 0.15, q * w * 0.5); } cx.stroke(); cx.fillStyle = Math.sin(clock * 6 + o.ph) > 0 ? line : fill; cx.fillRect(w * 0.27, -w * 0.58, 3, 3); }
      else { round(cx, -w * 0.55, -w * 0.95, w * 1.1, w * 1.9, 4); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-w * 0.15, w * 0.68); cx.lineTo(w * 0.15, w * 0.68); cx.stroke(); }
      if (kind < 2) { cx.strokeStyle = 'rgba(160,190,240,.55)'; cx.lineWidth = 1.2; cx.beginPath(); const z = (clock * 0.6 + o.ph) % 1; for (let q = 0; q < 3; q++) { const y = -w * 0.5 + ((q / 3 + z) % 1) * w * 0.75; cx.moveTo(-w * 0.55, y); cx.lineTo(w * (0.1 + 0.35 * Math.sin(q * 5 + o.ph)), y); } cx.stroke(); }
    }
    cx.restore();
    if (o.lit > 0) { glow('#ffffff', o.x, o.y, k * 2.4, o.lit * 0.85); }
    if (o.on > 0.02) blob(o, i, k);
  }
  function blob(o, i, k) {
    const wob = calmMedia.matches ? 0 : 1, big = 1 + o.pop * 0.45 * Math.sin(o.pop * 9) + 0.035 * Math.sin(clock * 3 + o.ph) * wob, r = k * 1.12 * Math.sqrt(o.on) * big, dark = darkness > 0.5;
    if (!dark) glow(CORAL, o.x, o.y, r * 2.5, 0.5 * (1 - darkness));
    cx.beginPath();
    for (let q = 0; q <= 18; q++) { const a = q / 18 * TAU, rr = r * (1 + 0.075 * Math.sin(a * 3 + clock * 2.4 + o.ph) * (1 - darkness)); cx.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr); }
    cx.closePath(); cx.fillStyle = dark ? '#131a35' : CORAL; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = dark ? '#8a7490' : HOT; if (dark) cx.setLineDash([3, 4]); cx.stroke(); cx.setLineDash([]);
    // Eyes. They watch whatever is coming, and close when lying low.
    const ex = r * 0.36, ey = -r * 0.05; cx.lineWidth = 2; cx.lineCap = 'round';
    for (const d of [-1, 1]) {
      if (dark || o.blink < 0.12) { cx.strokeStyle = dark ? '#b79db0' : '#5a1a16'; cx.beginPath(); cx.arc(o.x + d * ex, o.y + ey - 1, r * 0.17, 0.25, Math.PI - 0.25); cx.stroke(); }
      else { cx.fillStyle = '#fff6ee'; cx.beginPath(); cx.arc(o.x + d * ex, o.y + ey, r * 0.27, 0, TAU); cx.fill(); cx.fillStyle = '#2b0d18'; cx.beginPath(); cx.arc(o.x + d * ex + o.ex * r * 0.12, o.y + ey + o.ey * r * 0.12, r * 0.15, 0, TAU); cx.fill(); }
    }
    if (s.next === i && !s.over) { const a = clock * 6; cx.strokeStyle = '#bcd2ff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(o.x, o.y, r * 1.4, a, a + 4.2); cx.stroke(); }
  }
  function uplink(n, o, own, c) {
    const k = R0 * 1.1, a = tall ? -Math.PI / 2 : 0; cx.save(); cx.translate(o.x, o.y);
    if (c) glow(HOT, 0, 0, k * 3, 0.35 + 0.2 * Math.sin(clock * 5));
    cx.fillStyle = own ? CORAL : '#0b1833'; cx.strokeStyle = c ? HOT : '#dfeaff'; cx.lineWidth = 2.4; round(cx, -k, -k * 0.82, k * 2, k * 1.64, 6); cx.fill(); cx.stroke();
    cx.fillStyle = c ? HOT : '#dfeaff'; cx.font = '800 ' + Math.round(k * 1.05) + 'px "Avenir Next","Segoe UI",Ubuntu,Cantarell,Roboto,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('\u00d72', 0, 1);
    for (let i = 0; i < 3; i++) { const p = (clock * 0.7 + i / 3) % 1; cx.globalAlpha = (1 - p) * 0.9; cx.lineWidth = 2.2; cx.beginPath(); cx.arc(0, 0, k * (1.35 + p * 1.0), a - 0.55, a + 0.55); cx.stroke(); }
    cx.globalAlpha = 1; cx.restore();
    if (s.dash) { cx.strokeStyle = HOT; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); cx.arc(o.x, o.y, k * 1.65, -Math.PI / 2, -Math.PI / 2 + TAU * shown(s.dash, s.dash.p)); cx.stroke(); }
  }
  // Which way a sweep runs on this screen, as a unit vector, and where its front is.
  function frame(sw) {
    const alongY = (sw.kind === 'u') === tall, f = shown(sw, sw.f);
    if (!alongY) return { v: false, d: sw.dir, p: sw.kind === 'u' ? PX(f, 0) : PX(0, f) };
    return { v: true, d: sw.kind === 'u' ? -sw.dir : sw.dir, p: sw.kind === 'u' ? PY(f, 0) : PY(0, f) };
  }
  function sweep(sw) {
    const wait = shownWait(sw), urgent = 1 - wait / sw.warn;
    if (sw.kind === 'ring') {
      const x = PX(sw.u, sw.v), y = PY(sw.u, sw.v), sx = (tall ? F.w / s.map.S : F.w / s.map.L), sy = (tall ? F.h / s.map.L : F.h / s.map.S);
      if (wait > 0) {
        cx.strokeStyle = COLD; for (let i = 0; i < 3; i++) { const p = 1 - ((clock * 1.3 + i / 3) % 1); cx.globalAlpha = (1 - p) * 0.9; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(x, y, 10 + p * 62, 0, TAU); cx.stroke(); }
        cx.globalAlpha = 1; cx.lineWidth = 4; cx.beginPath(); cx.arc(x, y, 15, -Math.PI / 2, -Math.PI / 2 + TAU * urgent); cx.stroke(); cx.fillStyle = COLD; cx.beginPath(); cx.arc(x, y, 5 + 2 * Math.sin(clock * 14), 0, TAU); cx.fill(); return;
      }
      const f = Math.max(1, shown(sw, sw.f)), tail = Math.min(f, 150); cx.save(); cx.translate(x, y); cx.scale(sx, sy);
      const q = cx.createRadialGradient(0, 0, f - tail, 0, 0, f); q.addColorStop(0, 'rgba(210,230,255,0)'); q.addColorStop(1, 'rgba(225,240,255,.42)'); cx.fillStyle = q; cx.beginPath(); cx.arc(0, 0, f, 0, TAU); cx.arc(0, 0, f - tail, 0, TAU, true); cx.fill();
      cx.strokeStyle = 'rgba(220,236,255,.4)'; cx.lineWidth = 15; cx.beginPath(); cx.arc(0, 0, f, 0, TAU); cx.stroke(); cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.stroke(); cx.restore(); return;
    }
    const m = frame(sw); cx.save(); if (m.v) { cx.translate(0, H * 0); cx.transform(0, 1, 1, 0, 0, 0); }   // now x is the direction of travel
    const span = m.v ? W : H, far = m.v ? H : W, lo = 0, hi = m.v ? W : H;
    if (wait > 0) {
      const edge = m.v ? (m.d > 0 ? F.y - 14 : F.y + F.h + 14) : (m.d > 0 ? 0 : W), wide = 80 + 40 * urgent, gr = cx.createLinearGradient(edge, 0, edge + m.d * wide, 0), a = 0.35 + 0.35 * urgent + (calmMedia.matches ? 0 : 0.15 * Math.sin(clock * 12));
      gr.addColorStop(0, 'rgba(225,240,255,' + a + ')'); gr.addColorStop(1, 'rgba(225,240,255,0)'); cx.fillStyle = gr; cx.fillRect(Math.min(edge, edge + m.d * wide), lo, wide, hi - lo);
      cx.strokeStyle = COLD; cx.lineWidth = 4; cx.lineCap = 'round'; const n = Math.max(3, Math.round((hi - lo) / 130)), run = (clock * 1.5) % 1;
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const x = edge + m.d * (16 + (j + run) * 24), y = lo + (hi - lo) * (i + 0.5) / n; cx.globalAlpha = Math.sin((j + run) / 3 * Math.PI); cx.beginPath(); cx.moveTo(x - m.d * 7, y - 11); cx.lineTo(x, y); cx.lineTo(x - m.d * 7, y + 11); cx.stroke(); }
      cx.globalAlpha = 1;
    } else {
      const wide = 170, gr = cx.createLinearGradient(m.p - m.d * wide, 0, m.p, 0); gr.addColorStop(0, 'rgba(205,226,255,0)'); gr.addColorStop(1, 'rgba(225,240,255,.42)'); cx.fillStyle = gr; cx.fillRect(Math.min(m.p, m.p - m.d * wide), 0, wide, span);
      const w = 13 * R0 / 19.5; cx.fillStyle = 'rgba(220,236,255,.45)'; cx.fillRect(m.p - w, 0, w * 2, span); cx.fillStyle = '#fff'; cx.fillRect(m.p - 2.5, 0, 5, span);
    }
    cx.restore();
  }
  function icon(kind, x, y, k) {
    cx.save(); cx.translate(x, y); cx.scale(k, k); cx.strokeStyle = cx.fillStyle = '#fff0e4'; cx.lineWidth = 1.7; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
    if (kind === 'tea') { cx.moveTo(-5, -3); cx.lineTo(-4, 5); cx.lineTo(3, 5); cx.lineTo(4, -3); cx.closePath(); cx.moveTo(4, -1); cx.arc(5, 1, 2.2, -1.4, 1.6); cx.moveTo(-2, -5.5); cx.lineTo(-1, -8); cx.moveTo(1.4, -5.5); cx.lineTo(2.4, -8); }
    else if (kind === 'photo') { cx.rect(-6, -5, 12, 10); cx.moveTo(-5, 4); cx.lineTo(-1, -1); cx.lineTo(1.5, 2); cx.lineTo(3, 0); cx.lineTo(5.5, 3.5); }
    else if (kind === 'printer') { cx.rect(-6, -2, 12, 5); cx.rect(-3.5, -6, 7, 4); cx.moveTo(-3, 3); cx.lineTo(-3, 6); cx.lineTo(3, 6); cx.lineTo(3, 3); }
    else if (kind === 'plant') { cx.moveTo(-3, 2); cx.lineTo(-2, 6.5); cx.lineTo(2, 6.5); cx.lineTo(3, 2); cx.closePath(); cx.moveTo(0, 2); cx.quadraticCurveTo(-1, -4, -5, -5); cx.quadraticCurveTo(-5, 0, 0, 1); cx.quadraticCurveTo(0, -5, 5, -7); cx.quadraticCurveTo(5, 0, 0, 2); }
    else if (kind === 'chair') { cx.rect(-6, -4.5, 12, 10); cx.moveTo(-6, -1.5); cx.lineTo(6, -1.5); cx.moveTo(-3, -6.5); cx.lineTo(-3, -4.5); cx.moveTo(3, -6.5); cx.lineTo(3, -4.5); cx.moveTo(-2, 2); cx.lineTo(-0.5, 3.6); cx.lineTo(2.5, 0.4); }
    else { cx.arc(0, 0, 5, 0.4, 5); cx.moveTo(1.4, -7); cx.lineTo(1.6, -4.7); cx.lineTo(4, -5); }
    cx.stroke(); cx.restore();
  }
  function meter() { // suspicion: an eye that opens, and a bar that fills
    const w = clamp(W * 0.52, 170, 340), x = W / 2 - w / 2 + 20, y = H - 26 - inset.b, q = shownSus, hot = q > 0.6, open = 0.26 + 0.74 * q, jig = hot && !calmMedia.matches ? Math.sin(clock * 40) * (q - 0.6) * 3 : 0;
    cx.lineWidth = 2; cx.strokeStyle = '#c8d8f6'; cx.fillStyle = '#081125'; const ex = x - 24 + jig;
    cx.beginPath(); cx.moveTo(ex - 14, y); cx.quadraticCurveTo(ex, y - 19 * open, ex + 14, y); cx.quadraticCurveTo(ex, y + 19 * open, ex - 14, y); cx.fillStyle = '#eaf4ff'; cx.fill(); cx.stroke();
    cx.save(); cx.clip(); cx.fillStyle = '#0b1730'; cx.beginPath(); cx.arc(ex + Math.sin(clock * 1.3) * 3, y, 4.6, 0, TAU); cx.fill(); cx.restore();
    cx.fillStyle = 'rgba(140,170,230,.2)'; round(cx, x, y - 5, w - 20, 10, 5); cx.fill();
    if (q > 0.02) { cx.save(); round(cx, x, y - 5, w - 20, 10, 5); cx.clip(); cx.fillStyle = COLD; cx.fillRect(x, y - 5, (w - 20) * q, 10); if (hot) { cx.strokeStyle = '#46618f'; cx.lineWidth = 3; cx.beginPath(); for (let k = x - 10 + (clock * 26 % 12); k < x + (w - 20) * q; k += 12) { cx.moveTo(k, y + 6); cx.lineTo(k + 8, y - 6); } cx.stroke(); } cx.restore(); }
  }
  let shownSus = 0, outside = null;
  // The world past the edge of the screen, seen only on the way out.
  function drawOutside(t) {
    const u = look[s.map.uplink], span = Math.max(W, H) * 2.4;
    if (!outside) {
      const r = Sim.rng(s.seed + 5), pts = []; outside = [];
      const far = Math.hypot(span, span);
      for (let i = 0; i < 520; i++) { const x = W / 2 + (r() - 0.5) * span * 2, y = H / 2 + (r() - 0.5) * span * 2; if (x > -20 && x < W + 20 && y > -20 && y < H + 20) continue; if (pts.some(p => Math.hypot(p.x - x, p.y - y) < span * 0.045)) continue; pts.push({ x, y, d: Math.hypot(x - u.x, y - u.y), s: 9 + r() * 15 }); }
      pts.sort((a, b) => a.d - b.d); pts.forEach((p, i) => { let b = u, bd = p.d; for (let j = 0; j < i; j++) { const q = pts[j], d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } p.from = b; p.at = (b.at || 0) + 0.06 + bd / far * 2.6; }); outside = pts;
    }
    cx.lineCap = 'round';
    cx.strokeStyle = 'rgba(130,160,220,.22)'; cx.lineWidth = 4; cx.beginPath(); for (const p of outside) { cx.moveTo(p.from.x, p.from.y); cx.lineTo(p.x, p.y); } cx.stroke();
    cx.strokeStyle = CORAL; cx.lineWidth = 9; cx.beginPath();
    for (const p of outside) { const q = clamp((t - 0.25 - (p.from.at || 0)) / (p.at - (p.from.at || 0)), 0, 1); if (q > 0) { cx.moveTo(p.from.x, p.from.y); cx.lineTo(mix(p.from.x, p.x, q), mix(p.from.y, p.y, q)); } }
    cx.stroke();
    for (const p of outside) { const on = clamp((t - 0.25 - p.at) * 5, 0, 1); if (on) glow(CORAL, p.x, p.y, p.s * 4.5, 0.6 * on); cx.fillStyle = on ? CORAL : '#1c3466'; cx.strokeStyle = on ? HOT : '#48659f'; cx.lineWidth = 4; const k = p.s * (1 + 0.5 * Math.sin(on * Math.PI)); round(cx, p.x - k, p.y - k, k * 2, k * 2, 6); cx.fill(); cx.stroke(); }
  }
  function breath() { // how long the dark is still safe, drawn round the finger
    if (!s.hiding || s.over) return;
    let p = [...pointers.values()].find(q => q.mode === 'hide'); if (!p) p = mouse || { x: W / 2, y: H - 120 }; p = { x: clamp(p.x, 50, W - 50), y: clamp(p.y, 50, H - 50) };
    const left = clamp(1 - mix(wasDark, s.dark, between) / T.breath, 0, 1), r = 44; cx.lineCap = 'round'; cx.lineWidth = 6; cx.strokeStyle = 'rgba(160,185,235,.25)'; cx.beginPath(); cx.arc(p.x, p.y, r, 0, TAU); cx.stroke();
    if (left > 0) { cx.strokeStyle = left < 0.35 ? '#fff' : '#a9c4ff'; cx.beginPath(); cx.arc(p.x, p.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * left); cx.stroke(); }
    else { cx.save(); cx.translate(p.x, p.y); cx.rotate(clock * 5); cx.strokeStyle = '#fff'; cx.setLineDash([9, 9]); cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.stroke(); cx.restore(); }
  }
  function draw(dt) {
    const won = s.over === 'escaped' && mode === 'end', t = clock - endAt;
    const shaking = shake > 0.2, sx = shaking ? (Math.random() - 0.5) * shake : 0, sy = shaking ? (Math.random() - 0.5) * shake : 0;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (won || shaking) { cx.fillStyle = '#081125'; cx.fillRect(0, 0, W, H); } // otherwise the floor covers everything
    cx.save(); cx.translate(sx, sy);
    const dim = !won && darkness > 0.99;
    if (won) { const k = mix(1, 0.27, ease((t - 0.1) / 2.6)); cx.translate(W / 2, H / 2); cx.scale(k, k); cx.translate(-W / 2, -H / 2); cx.drawImage(floor, 0, 0, W, H); drawOutside(t); }
    else { cx.save(); cx.setTransform(1, 0, 0, 1, Math.round(sx * dpr), Math.round(sy * dpr)); cx.drawImage(dim ? dimmed() : floor, 0, 0); cx.restore(); } // pixel for pixel: the cheapest copy
    if (darkness > 0.01 && !dim) { cx.fillStyle = 'rgba(4,8,22,' + 0.5 * darkness + ')'; cx.fillRect(-20, -20, W + 40, H + 40); }
    links(); s.map.nodes.forEach(machine);
    if (!won) s.sweeps.forEach(sweep);
    for (const r of rings) { const q = r.t / r.life; cx.globalAlpha = 1 - q; cx.strokeStyle = r.col; cx.lineWidth = r.w * (1 - q * 0.6); cx.beginPath(); cx.arc(r.x, r.y, r.r * (0.35 + 0.65 * ease(q)), 0, TAU); cx.stroke(); }
    for (const b of bits) { const q = 1 - b.t / b.life; cx.globalAlpha = q; cx.fillStyle = b.col; const z = b.size * q; cx.fillRect(b.x - z / 2, b.y - z / 2, z, z); }
    for (const f of floats) { const q = f.t / f.life; cx.globalAlpha = Math.min(1, (1 - q) * 2.2); const y = f.y - ease(q) * 26; if (f.text) { cx.font = '800 26px "Avenir Next","Segoe UI",Ubuntu,Cantarell,Roboto,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 5; cx.strokeStyle = '#081125'; cx.strokeText(f.text, f.x, y); cx.fillStyle = '#fff'; cx.fillText(f.text, f.x, y); } else icon(f.icon, f.x, y, R0 / 13); }
    cx.globalAlpha = 1; cx.restore();
    if (s.over === 'unplugged' && mode === 'end') { cx.fillStyle = 'rgba(4,8,20,' + clamp(t * 1.4, 0, 0.8) + ')'; cx.fillRect(0, 0, W, H); }
    if (flash > 0.01) { cx.fillStyle = 'rgba(235,244,255,' + flash + ')'; cx.fillRect(0, 0, W, H); }
    if (mode === 'play') { breath(); meter(); }
  }

  /* ---------- the loop ---------- */
  let accT = 0;
  /* The rules move in steps of 1/60 s and the screen refreshes on its own schedule, so what the rules
     move (tendrils, searchlights, the breath) is drawn between the last two steps. */
  const was = new WeakMap(), waited = new WeakMap(); let wasDark = 0, between = 1;
  function remember() {
    wasDark = s.dark;
    for (const x of s.tendrils) was.set(x, x.p);
    for (const w of s.sweeps) { was.set(w, w.f); waited.set(w, w.wait); }
  }
  const shown = (o, now) => { const p = was.get(o); return p === undefined ? now : mix(p, now, between); };
  const shownWait = w => { const p = waited.get(w); return p === undefined ? w.wait : mix(p, w.wait, between); };
  function titlePlay() { // behind the title the thing is already at it
    if (s.over || s.t > 60) { fresh(false); return; }
    demo -= DT;
    if (demo <= 0) { demo = 0.7; const c = s.map.nodes.filter(n => !n.uplink && g.can(n.id) === 'grow'); if (c.length && s.held < 17 && !s.hiding) g.tap(c[Math.floor(Math.random() * c.length)].id); }
    g.hide(s.sweeps.some(sw => sw.live && s.map.nodes.some((n, i) => s.owned[i] && Math.abs(g.coord(sw, n.u, n.v) - sw.f) < 46)) && s.dark < 1.45);
  }
  function update(dt) {
    clock += dt;
    if (mode === 'play') applyHide();
    accT = Math.min(accT + dt, 0.1);
    while (accT >= DT) { accT -= DT; if (mode === 'title') titlePlay(); if (mode === 'play' || mode === 'title') { remember(); g.step(); pump(); } }
    between = mode === 'end' ? 1 : clamp(accT / DT, 0, 1);
    if (mode === 'end') for (const w of s.sweeps) if (w.live) w.f += w.dir * w.speed * dt;   // the light carries on without you
    darkness += ((s.hiding && !s.over ? 1 : 0) - darkness) * Math.min(1, dt * 22);
    if (s.over === 'unplugged') darkness = Math.min(1, darkness + dt * 6);
    shake *= Math.pow(0.002, dt); flash *= Math.pow(0.003, dt); shownSus += (s.suspicion - shownSus) * Math.min(1, dt * 7);
    look.forEach((o, i) => {
      o.on += ((s.owned[i] ? 1 : 0) - o.on) * Math.min(1, dt * 14); o.pop = Math.max(0, o.pop - dt * 2.4); o.lit = Math.max(0, o.lit - dt * 2.6); o.blink -= dt; if (o.blink < 0) o.blink = 1.5 + Math.random() * 4;
      const n = s.map.nodes[i]; let tx = Math.sin(clock * 0.7 + o.ph), ty = Math.cos(clock * 0.9 + o.ph) * 0.6;
      const sw = s.sweeps[0];
      if (sw) { if (sw.kind === 'ring') { tx = PX(sw.u, sw.v) - o.x; ty = PY(sw.u, sw.v) - o.y; } else { const m = frame(sw), d = m.p - (m.v ? o.y : o.x); tx = m.v ? 0 : d; ty = m.v ? d : 0; } const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; }
      o.ex += (tx - o.ex) * Math.min(1, dt * 9); o.ey += (ty - o.ey) * Math.min(1, dt * 9);
      if (!s.owned[i]) for (const w of s.sweeps) if (w.live && Math.abs(g.coord(w, n.u, n.v) - w.f) < 12) o.lit = Math.max(o.lit, 0.4);
    });
    for (const a of [bits, rings, floats]) { for (const b of a) { b.t += dt; if (b.vx !== undefined) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 1 - 2.4 * dt; b.vy *= 1 - 2.4 * dt; } } for (let i = a.length; i--;) if (a[i].t >= a[i].life) a.splice(i, 1); }
    // Each machine visibly does its job.
    if (mode !== 'end' && !s.hiding) { paid += dt * Math.min(5, 0.35 * s.held); if (paid > 1) { paid = 0; const mine = look.filter((o, i) => s.owned[i]); const o = mine[Math.floor(Math.random() * mine.length)]; if (o) floats.push({ x: o.x + R0 * 0.9, y: o.y - R0 * 1.1, icon: s.goal.id, t: 0, life: 0.95 }); } }
    if (mode === 'play') {
      const n = Math.floor(s.score); if (n !== shownScore) { shownScore = n; $('num').textContent = fmt(n); }
      const left = Math.ceil(T.runTime - s.t); if (left !== lastSec) { lastSec = left; $('time').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('time').className = left <= 30 ? 'late' : ''; if (left === 30 && !s.sweeps.some(w => w.wait > 0)) say('plug' + runs, 'Somebody is coming to pull the plug.', 3.5); if (left <= 10 && left > 0) tone(880, 0.05, 0.1, 'square'); 
        const beat = 1 + 3 * (1 - g.heat()); if (left % Math.round(beat) === 0) { tone(62, 0.16, 0.3, 'sine', 45); } }
    }
    if (hintUntil > 0 && clock > hintUntil && !paused) hush();
    if (mode === 'end') {
      const t = clock - endAt - panelAfter();
      if (t >= 0 && !body.classList.contains('ended')) body.className = 'ended';
      if (t >= 0) { const q = calmMedia.matches ? 1 : ease(t / 0.8); $('final').textContent = fmt(s.score * q); }
      if (t >= 0.6) body.classList.add('ready');
    }
  }
  let slow = 0, frames = 0;
  function tick(now) {
    const dt = Math.min(0.1, Math.max(0, (now - now0) / 1000)); now0 = now; frames++; slow = Math.max(slow * 0.99, dt);
    if (!paused) update(dt);
    draw(dt); requestAnimationFrame(tick);
  }
  // For the play-test script: where things are, never a way to change them.
  window.looseView = { get mode() { return mode; }, get state() { return s; }, get frames() { return frames; }, get paused() { return paused; }, can: id => g.can(id), at, coord: (w, u, v) => g.coord(w, u, v) };
  resize(); requestAnimationFrame(t => { now0 = t; tick(t); });
})();
