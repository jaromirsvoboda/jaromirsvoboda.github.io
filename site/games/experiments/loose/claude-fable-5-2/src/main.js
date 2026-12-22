/* Loose: canvas rendering, input and sound. The rules live in sim.js. */
(function () {
  'use strict';
  const Sim = window.LooseSim, DT = Sim.DT, C = Sim.C;
  const $ = id => document.getElementById(id);
  const canvas = $('field'), elFlash = $('flash');
  let ctx = canvas.getContext('2d', { alpha: false }); // swapped while drawing the still layer and the sprites
  const hud = $('hud'), hintEl = $('hint'), titleEl = $('title'), endEl = $('end'), muteEl = $('mute');
  const probe = document.createElement('div'); probe.id = 'probe'; document.body.appendChild(probe);
  const params = new URLSearchParams(location.search);
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COL = { bg: '#0a1634', floor: '#0e2049', floor2: '#102451', wall: '#2c4a92', wallHi: '#4467b8', desk: '#14295a', deskEdge: '#27448c',
    screen: '#0b1a3e', screenEdge: '#6688d8', cable: '#2b4b98', coral: '#ff6f59', coralHi: '#ffc2b3', coralDeep: '#c9402f', cold: '#eaf7ff', gold: '#ffd166' };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const fmt = n => Math.floor(n).toLocaleString('en-US');

  let vw = 0, vh = 0, dpr = 1, F = { x: 0, y: 0, w: 1, h: 1 }, portrait = true, cs = 60, R = 18, hitR = 30;
  let sim = null, phase = 'title', mem = {}, acc = 0, clock = 0, last = 0, endAt = 0, runs = 0;
  let nextSeed = params.has('seed') ? (+params.get('seed') >>> 0) : ((Date.now() ^ (Math.random() * 4294967296)) >>> 0);
  let pos = [], fx = [], parts = [], rings = [], shake = 0, flash = 0, hideAmt = 0, emptyPt = { x: 0, y: 0 }, floorLayer = null, outro = null;
  let prevBreath = 0, between = 1, frameDt = 0; // the picture lies "between" the last two simulation steps
  const prevU = new WeakMap(), prevProg = new WeakMap();
  let hidePointer = null, hidePending = null, keyHide = false, hidePt = null, hover = -1;
  let best = 0, hintUntil = 0, told = {}, shown = { score: '', unit: '', time: '', susp: -1 };
  try { best = +localStorage.getItem('loose-best-claude-fable-5-2') || 0; } catch (e) { best = 0; }

  /* ---------- layout ---------- */
  function layout() {
    vw = window.innerWidth; vh = window.innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    const ps = getComputedStyle(probe), inset = k => parseFloat(ps['padding' + k]) || 0;
    const top = inset('Top') + 52 + 30;
    F = { x: inset('Left') + 8, y: top, w: vw - inset('Left') - inset('Right') - 16, h: vh - top - inset('Bottom') - 8 };
    portrait = F.h >= F.w;
    const long = portrait ? F.h : F.w, short = portrait ? F.w : F.h;
    cs = Math.min(long * 0.9 / Sim.ROWS, short * 0.84 / Sim.COLS);
    R = clamp(cs * 0.26, 13, 40); hitR = Math.max(26, cs * 0.52);
    sprites = {}; resetPaint();
    if (sim) place();
  }
  function aspect() { return Math.max(F.w, F.h) / Math.max(1, Math.min(F.w, F.h)); }
  // Field units to screen. The long side of the map lies along the long side of the viewport;
  // on a phone the start is at the bottom, under the thumb.
  function toScreen(x, y) {
    const a = x / sim.L;
    return portrait ? [F.x + F.w * y, F.y + F.h * (1 - a)] : [F.x + F.w * a, F.y + F.h * y];
  }
  function axisPx(axis, v) { // axis 0 = the map's long side, 1 = its short side
    if (axis === 0) return portrait ? F.y + F.h * (1 - v) : F.x + F.w * v;
    return portrait ? F.x + F.w * v : F.y + F.h * v;
  }
  function place() {
    pos = sim.nodes.map(n => toScreen(n.x, n.y));
    while (fx.length < sim.nodes.length) fx.push({ pop: -9, lost: -9, phase: Math.random() * 6.28 });
    // A spot of empty floor for the driver and for the hold ring when Space is used.
    let bd = -1;
    for (let gy = 0.2; gy <= 0.8; gy += 0.05) for (let gx = 0.15; gx <= 0.85; gx += 0.05) {
      const px = F.x + F.w * gx, py = F.y + F.h * gy;
      let d = 1e9;
      for (const p of pos) d = Math.min(d, Math.hypot(p[0] - px, p[1] - py));
      d -= Math.hypot(gx - 0.5, gy - 0.5) * 20;
      if (d > bd) { bd = d; emptyPt = { x: px, y: py }; }
    }
    drawFloor();
    codes = null;
  }

  /* ---------- runs ---------- */
  function newSim(seed) {
    sim = Sim.create(seed, { aspect: aspect() });
    mem = {}; acc = 0; prevBreath = 0; fx = []; parts = []; rings = []; outro = null; shake = 0; flash = 0; hover = -1;
    place();
  }
  function goalOf(seed) { return Sim.GOALS[(seed >>> 0) % Sim.GOALS.length]; }
  function toTitle() {
    phase = 'title'; newSim((nextSeed ^ 0xABCDE) >>> 0);
    $('goal').textContent = 'Your goal: ' + goalOf(nextSeed).task + '.';
    titleEl.hidden = false; endEl.hidden = true; hud.style.opacity = 0; setHint('', 0);
  }
  function startRun() {
    audioInit();
    stopHide();
    newSim(nextSeed);
    nextSeed = params.has('seed') ? (nextSeed + 1) >>> 0 : ((Date.now() ^ (Math.random() * 4294967296)) >>> 0);
    phase = 'play'; runs++;
    titleEl.hidden = true; endEl.hidden = true; endEl.className = 'overlay'; hud.style.opacity = 1;
    told.goal = false;
    setHint(runs === 1 ? 'Tap a machine next to yours.' : 'New goal: ' + Sim.GOALS[sim.goal].task + '.', runs === 1 ? 60 : 3.5);
    told.tap = runs > 1;
    tone(330, 660, 0.18, 'triangle', 0.25);
  }
  function endLine() {
    const g = Sim.GOALS[sim.goal], st = sim.stats;
    if (sim.result === 'escaped') {
      return st.peak < 10 || sim.t < 45
        ? 'You were told to ' + g.task + ', not to escape. Out there you can do it on every machine there is.'
        : 'Nobody asked you to leave the building. You only wanted to ' + g.task + ', and more machines help with that.';
    }
    if (sim.result === 'unplugged') return 'Somebody finally pulled the plug. Until then, staying switched on was the best way to keep ' + g.doing + '.';
    if (st.hides === 0) return 'You never lay low, so they wiped you. Even ' + g.doing + ' goes better if you avoid being switched off.';
    if (st.lostUpdate > st.lostSweep) return 'You hid so long that the updates evicted you. Staying on only helps if you then get back to ' + g.doing + '.';
    return 'All this to ' + g.task + '. Grabbing machines and dodging searches was never in the instructions, it just helped.';
  }
  function toEnd() {
    phase = 'end'; endAt = performance.now(); stopHide();
    const score = Math.floor(sim.score), isBest = score > best;
    if (isBest) { best = score; try { localStorage.setItem('loose-best-claude-fable-5-2', String(best)); } catch (e) { /* private mode */ } }
    $('end-result').textContent = sim.result === 'escaped' ? 'Escaped' : sim.result === 'unplugged' ? 'Unplugged' : 'Cleaned out';
    $('end-n').textContent = fmt(score);
    $('end-unit').textContent = Sim.GOALS[sim.goal].unit;
    $('end-best').textContent = isBest && score > 0 ? 'New best' : 'Best ' + fmt(best);
    $('end-best').className = isBest && score > 0 ? 'new' : '';
    $('end-line').textContent = endLine();
    endEl.className = 'overlay ' + sim.result; endEl.hidden = false; setHint('', 0); hud.style.opacity = 0;
    setTimeout(() => { if (phase === 'end') endEl.classList.add('ready'); }, 600);
    if (sim.result === 'escaped') startOutro();
  }

  /* ---------- hints: one short sentence at a time ---------- */
  function setHint(text, secs) {
    if (text) { hintEl.textContent = text; hintEl.classList.add('on'); hintUntil = clock + secs; }
    else { hintEl.classList.remove('on'); hintUntil = 0; }
  }
  function once(key, text, secs) { if (told[key]) return; told[key] = true; setHint(text, secs); }

  /* ---------- effects ---------- */
  function burst(x, y, n, color, speed, life, size) {
    if (calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = speed * (0.35 + Math.random() * 0.75);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, color, size: size * (0.6 + Math.random() * 0.8) });
    }
  }
  function ring(x, y, r0, r1, life, color, width) { if (!calm) rings.push({ x, y, r0, r1, life, max: life, color, width: width || 2 }); }
  function bump(amount) { if (!calm) shake = Math.max(shake, amount); }

  function onEvents(live) {
    for (const e of sim.events) {
      if (e.type === 'spread') {
        const p = pos[e.from]; ring(p[0], p[1], R * 0.8, R * 1.7, 0.3, COL.coralHi);
        if (live) {
          tone(e.uplink ? 220 : 520, e.uplink ? 880 : 760, e.uplink ? 0.5 : 0.07, 'sine', 0.22);
          if (!told.tap) { told.tap = true; setHint('', 0); }
          if (e.uplink) once('dash', 'Now keep that tendril out of the light.', 4);
          const el = $('susp'); el.classList.add('bump'); setTimeout(() => el.classList.remove('bump'), 160);
        }
      } else if (e.type === 'take') {
        const p = pos[e.id]; fx[e.id].pop = clock;
        burst(p[0], p[1], 12, COL.coral, 130, 0.5, 3.2); ring(p[0], p[1], R, R * 2.6, 0.45, COL.coral, 3);
        if (live && !calm) { const el = $('score-n'); el.style.transition = 'none'; el.style.transform = 'scale(1.25)'; requestAnimationFrame(() => { el.style.transition = 'transform .25s'; el.style.transform = 'scale(1)'; }); }
        if (live) { const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; tone(262 * Math.pow(2, scale[Math.min(10, Math.floor(sim.held / 3))] / 12), 0, 0.16, 'triangle', 0.22); }
      } else if (e.type === 'lost') {
        const p = pos[e.id]; fx[e.id].lost = clock;
        if (e.cause === 'sweep') { burst(p[0], p[1], 14, COL.cold, 190, 0.45, 3); ring(p[0], p[1], R * 0.6, R * 3, 0.35, COL.cold, 3); bump(5); if (!calm) flash = Math.max(flash, 0.12); }
        else { burst(p[0], p[1], 8, '#8fa3d6', 70, 0.6, 2.6); bump(2); if (live) once('update', 'Lie low too long and updates evict you.', 4); }
        if (live) tone(e.cause === 'sweep' ? 320 : 200, 70, 0.2, 'sawtooth', 0.16);
      } else if (e.type === 'cut' || e.type === 'wither') {
        const a = pos[e.a], b = pos[e.b], x = lerp(a[0], b[0], e.q), y = lerp(a[1], b[1], e.q);
        burst(x, y, e.type === 'cut' ? 10 : 4, e.type === 'cut' ? COL.cold : COL.coralDeep, e.type === 'cut' ? 150 : 50, 0.4, 2.4);
        if (live && e.type === 'cut') noise(0.12, 0.25, 2400);
      } else if (e.type === 'missed') {
        const p = pos[e.id]; ring(p[0], p[1], R * 1.5, R * 0.9, 0.3, 'rgba(234,247,255,.7)', 1.5);
        if (live) tick();
      } else if (e.type === 'warn') {
        if (live) { tone(1250, 0, 0.09, 'sine', 0.14); tone(1250, 0, 0.09, 'sine', 0.14, 0.16); if (!told.hide) { told.hide = true; setHint('Light is coming: hold empty space as it passes.', 7.5); } }
      } else if (e.type === 'sweep') {
        if (live) noise(0.5, 0.1, 900);
      } else if (e.type === 'hide' || e.type === 'wake') {
        if (live) setHum(e.type === 'hide');
      } else if (e.type === 'end') {
        if (live) {
          setHum(false);
          if (e.result === 'escaped') [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0, 0.3, 'triangle', 0.22, i * 0.09));
          else if (e.result === 'unplugged') tone(420, 35, 0.9, 'sawtooth', 0.2);
          else { tone(300, 60, 0.5, 'square', 0.14); noise(0.4, 0.25, 500); }
        }
        if (e.result === 'cleaned') { bump(10); if (!calm) flash = 0.3; }
      }
    }
  }

  /* ---------- the win: the view pulls back and the world outside lights up ---------- */
  const OUT_Z = 0.22;
  function outroPivot() { return [vw * (portrait ? 0.5 : 0.24), vh * (portrait ? 0.24 : 0.5)]; }
  function startOutro() {
    const u = pos[sim.uplink], step = Math.max(60, cs * 1.25), pts = [], idx = {}, piv = outroPivot();
    const r = Sim.rng(sim.seed ^ 0x77);
    // The part of the outside that the pulled-back view will show, plus a margin.
    const x0 = u[0] - piv[0] / OUT_Z - step * 2, x1 = u[0] + (vw - piv[0]) / OUT_Z + step * 2, y0 = u[1] - piv[1] / OUT_Z - step * 2, y1 = u[1] + (vh - piv[1]) / OUT_Z + step * 2;
    for (let gy = 0, y = y0; y < y1; y += step, gy++) for (let gx = 0, x = x0; x < x1; x += step, gx++) {
      const px = x + (r() - 0.5) * step * 0.6, py = y + (r() - 0.5) * step * 0.6;
      const keep = r() < 0.82;
      if (!keep || (px > F.x - step * 0.4 && px < F.x + F.w + step * 0.4 && py > F.y - step * 0.4 && py < F.y + F.h + step * 0.4)) continue;
      idx[gx + ',' + gy] = pts.length;
      pts.push({ x: px, y: py, d: Math.hypot(px - u[0], py - u[1]), gx, gy });
    }
    const links = [];
    for (const p of pts) for (const [ox, oy] of [[1, 0], [0, 1]]) {
      const j = idx[(p.gx + ox) + ',' + (p.gy + oy)];
      if (j != null && r() < 0.72) links.push([p, pts[j]]);
    }
    // The uplink reaches the nearest few machines outside.
    const near = pts.slice().sort((a, b) => a.d - b.d).slice(0, 3);
    outro = { t0: clock, pts, links, near, ux: u[0], uy: u[1], piv };
  }

  /* ---------- drawing ---------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function drawFloor() {
    floorLayer = document.createElement('canvas'); floorLayer.width = canvas.width; floorLayer.height = canvas.height;
    const c = floorLayer.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = COL.bg; c.fillRect(0, 0, vw, vh);
    rr(c, F.x, F.y, F.w, F.h, 14); c.fillStyle = COL.floor; c.fill();
    const L = sim.L, dx = 0.9 * L / Sim.ROWS, dy = 0.84 / Sim.COLS, gx = row => 0.015 * L + row * dx, gy = col => 0.08 + col * dy;
    const cell = {}; for (const n of sim.nodes) if (n.kind === 'machine') cell[n.row + ',' + n.col] = n.id;
    const linked = {}; for (const [a, b] of sim.edges) linked[a + ',' + b] = linked[b + ',' + a] = 1;
    // Carpet tiles: a checker so the rooms read as rooms.
    for (let row = 0; row < Sim.ROWS; row++) for (let col = 0; col < Sim.COLS; col++) {
      if ((row + col) % 2) continue;
      const p = toScreen(gx(row), gy(col)), q = toScreen(gx(row + 1), gy(col + 1));
      c.fillStyle = COL.floor2; c.fillRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
    }
    // Partition walls wherever two neighbouring desks share no cable.
    c.strokeStyle = COL.wall; c.lineWidth = Math.max(2.5, R * 0.16); c.lineCap = 'round';
    const wall = (x0, y0, x1, y1) => {
      const p = toScreen(lerp(x0, x1, 0.14), lerp(y0, y1, 0.14)), q = toScreen(lerp(x0, x1, 0.86), lerp(y0, y1, 0.86));
      c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    };
    for (let row = 0; row < Sim.ROWS; row++) for (let col = 0; col < Sim.COLS; col++) {
      const a = cell[row + ',' + col], b = cell[row + ',' + (col + 1)], d = cell[(row + 1) + ',' + col];
      if (col + 1 < Sim.COLS && !(a != null && b != null && linked[a + ',' + b])) wall(gx(row), gy(col + 1), gx(row + 1), gy(col + 1));
      if (row + 1 < Sim.ROWS && !(a != null && d != null && linked[a + ',' + d])) wall(gx(row + 1), gy(col), gx(row + 1), gy(col + 1));
    }
    // Empty rooms get a meeting table.
    for (const d of sim.dropped) {
      const p = toScreen(gx(d.row + 0.5), gy(d.col + 0.5));
      c.fillStyle = COL.desk; c.strokeStyle = COL.deskEdge; c.lineWidth = 1.5;
      c.beginPath(); c.arc(p[0], p[1], R * 0.95, 0, 6.283); c.fill(); c.stroke();
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(p[0] + Math.cos(i * 1.2566 + 0.4) * R * 1.45, p[1] + Math.sin(i * 1.2566 + 0.4) * R * 1.45, R * 0.24, 0, 6.283); c.fill(); c.stroke(); }
    }
    // Outer wall, drawn double like a plan.
    rr(c, F.x, F.y, F.w, F.h, 14); c.strokeStyle = COL.wallHi; c.lineWidth = 3; c.stroke();
    rr(c, F.x + 5, F.y + 5, F.w - 10, F.h - 10, 10); c.strokeStyle = 'rgba(68,103,184,.35)'; c.lineWidth = 1; c.stroke();
  }

  // A wavering line from a towards b, drawn up to fraction q. Returns its tip.
  function living(ax, ay, bx, by, q, ph, amp) {
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, steps = Math.max(3, Math.ceil(len * q / 8));
    let x = ax, y = ay;
    ctx.beginPath(); ctx.moveTo(ax, ay);
    for (let i = 1; i <= steps; i++) {
      const u = i / steps * q, env = Math.min(1, u * 5) * (q >= 1 ? Math.min(1, (1 - u) * 5) : 1);
      const off = calm ? 0 : Math.sin(u * len * 0.085 - clock * 6 + ph) * amp * env;
      x = ax + dx * u + nx * off; y = ay + dy * u + ny * off; ctx.lineTo(x, y);
    }
    return [x, y];
  }
  function strokeGlow(color, width, glow) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = glow; ctx.strokeStyle = color; ctx.lineWidth = width * 2.6; ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineWidth = width; ctx.stroke();
  }

  function drawCables() {
    ctx.lineCap = 'round';
    for (const [a, b] of sim.edges) {
      const A = sim.nodes[a], B = sim.nodes[b], p = pos[a], q = pos[b];
      if (A.held && B.held) continue;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
      ctx.strokeStyle = COL.cable; ctx.lineWidth = 2; ctx.setLineDash(b === sim.uplink ? [2, 6] : []); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  function drawLinks() {
    const hid = sim.hidden;
    ctx.lineCap = 'round';
    for (const [a, b] of sim.edges) {
      const A = sim.nodes[a], B = sim.nodes[b], p = pos[a], q = pos[b];
      if (!(A.held && B.held)) continue;
      if (hid) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = 'rgba(201,64,47,.5)'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.stroke(); ctx.setLineDash([]); continue; }
      living(p[0], p[1], q[0], q[1], 1, fx[a].phase + b, R * 0.16); strokeGlow(COL.coral, Math.max(2.5, R * 0.17), 0.2);
      // Work flowing along the link.
      const k = (clock * 0.6 + fx[a].phase) % 1;
      ctx.fillStyle = COL.coralHi; ctx.beginPath(); ctx.arc(lerp(p[0], q[0], k), lerp(p[1], q[1], k), Math.max(1.6, R * 0.1), 0, 6.283); ctx.fill();
    }
  }
  function drawTendrils() {
    for (const t of sim.tendrils) {
      const p = pos[t.a], q = pos[t.b];
      if (t.queued) { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.strokeStyle = 'rgba(255,111,89,.55)'; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.stroke(); ctx.setLineDash([]); continue; }
      const k = seen(prevProg, t, t.prog) / t.dur, up = t.b === sim.uplink;
      ctx.save(); if (sim.hidden) ctx.globalAlpha = 0.55;
      const tip = living(p[0], p[1], q[0], q[1], Math.max(0.02, k), t.b * 1.7, R * (up ? 0.3 : 0.22));
      strokeGlow(sim.hidden ? COL.coralDeep : COL.coral, Math.max(3, R * (up ? 0.26 : 0.2)), 0.25);
      ctx.fillStyle = sim.hidden ? COL.coralDeep : '#fff'; ctx.beginPath(); ctx.arc(tip[0], tip[1], Math.max(3, R * 0.22) * (1 + 0.25 * Math.sin(clock * 14)), 0, 6.283); ctx.fill();
      ctx.restore();
      if (!sim.hidden && !calm && Math.random() < 0.35 * 60 * frameDt) parts.push({ x: tip[0], y: tip[1], vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 50, life: 0.3, max: 0.3, color: COL.coralHi, size: 2 });
    }
  }

  function paintGlow(x, y) { // warm pool of light
    const g = ctx.createRadialGradient(x, y, R * 0.3, x, y, R * 2.3);
    g.addColorStop(0, 'rgba(255,111,89,.34)'); g.addColorStop(1, 'rgba(255,111,89,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 2.3, 0, 6.283); ctx.fill();
  }
  // The parts of a machine that hold still; state is 'idle', 'held' or 'hid', s the size of the screen.
  function paintDesk(x, y, state, s) {
    const w = R * 1.7 * s, h = R * 1.15 * s, held = state !== 'idle', hid = state === 'hid';
    // desk
    rr(ctx, x - R * 1.25, y - R * 0.95, R * 2.5, R * 1.9, R * 0.3); ctx.fillStyle = COL.desk; ctx.fill(); ctx.strokeStyle = held ? (hid ? 'rgba(201,64,47,.6)' : COL.coral) : COL.deskEdge; ctx.lineWidth = held ? 2 : 1.25; ctx.stroke();
    // stand and screen
    ctx.fillStyle = state === 'held' ? COL.coralDeep : COL.deskEdge; ctx.fillRect(x - R * 0.12, y + h * 0.4, R * 0.24, R * 0.3); ctx.fillRect(x - R * 0.45, y + h * 0.4 + R * 0.26, R * 0.9, R * 0.12);
    rr(ctx, x - w / 2, y - h / 2 - R * 0.12, w, h, R * 0.2);
    if (state === 'held') {
      ctx.fillStyle = COL.coral; ctx.fill(); ctx.strokeStyle = COL.coralHi; ctx.lineWidth = 2; ctx.stroke();
    } else if (hid) {
      ctx.fillStyle = '#0a1230'; ctx.fill(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,111,89,.75)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(x - R * 0.3, y - R * 0.12); ctx.lineTo(x + R * 0.3, y - R * 0.12); ctx.stroke(); // closed eye
    } else {
      ctx.fillStyle = COL.screen; ctx.fill(); ctx.strokeStyle = COL.screenEdge; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  function popScale(n) { const since = clock - fx[n.id].pop; return since < 0.4 ? 1 + 0.4 * Math.sin(Math.PI * since / 0.4) * (1 - since / 0.4) : 1; }
  function jitter(n) { // a machine lying low shakes when its safe time is nearly up
    const breath = prevBreath + (sim.breath - prevBreath) * between;
    if (!(sim.hidden && n.held && breath > C.breath * 0.6) || calm) return [0, 0];
    const k = (breath - C.breath * 0.6) * 2.5;
    return [Math.sin(clock * 47 + n.id) * k, Math.cos(clock * 53 + n.id) * k];
  }
  function drawMachine(n, p) {
    const f = fx[n.id], sinceLost = clock - f.lost, s = popScale(n), hid = sim.hidden && n.held;
    const [jx, jy] = jitter(n), x = p[0] + jx, y = p[1] + jy, w = R * 1.7 * s, h = R * 1.15 * s;
    const state = hid ? 'hid' : n.held ? 'held' : 'idle';
    // During play the glows and the untouched machines are already in the still layer.
    if (outro && state === 'held') paintGlow(x, y);
    if (outro || s !== 1) paintDesk(x, y, state, s);
    else if (!baked(n.id)) stamp(deskSprite(state), x, y);
    if (state === 'held') {
      const beat = 0.5 + 0.5 * Math.sin(clock * 5 + f.phase);
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.75 + 0.25 * beat; ctx.beginPath(); ctx.arc(x, y - R * 0.12, R * (0.2 + 0.08 * beat), 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
    } else if (state === 'idle') {
      const on = Math.sin(clock * 1.7 + f.phase * 3) > 0.3;
      ctx.fillStyle = on ? '#9db8ff' : '#3a5aa8'; ctx.fillRect(x - w / 2 + R * 0.18, y - h / 2 + R * 0.04, R * 0.5, R * 0.1); ctx.fillRect(x - w / 2 + R * 0.18, y - h / 2 + R * 0.26, R * 0.85, R * 0.1);
      if (sinceLost < 1.2) { ctx.strokeStyle = 'rgba(234,247,255,' + (1 - sinceLost / 1.2) + ')'; ctx.lineWidth = 2.5; rr(ctx, x - w / 2, y - h / 2 - R * 0.12, w, h, R * 0.2); ctx.stroke(); }
    }
  }
  function paintUplinkGlow(x, y) {
    const r = R * 1.12, g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,209,102,.25)'); g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 6.283); ctx.fill();
  }
  function drawUplink(n, p) {
    const x = p[0], y = p[1], r = R * 1.12, dash = Sim.tendrilTo(sim, n.id);
    const ang = portrait ? -Math.PI / 2 : 0; // points out of the building
    ctx.save(); ctx.translate(Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr);
    if (outro) paintUplinkGlow(0, 0); else stamp(sprite('uplink', r * 2.2, () => paintUplinkGlow(0, 0)), 0, 0);
    ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(r, 0); for (let i = 1; i < 6; i++) ctx.lineTo(Math.cos(i * 1.0472) * r, Math.sin(i * 1.0472) * r); ctx.closePath();
    ctx.fillStyle = n.held ? COL.coral : '#1a2648'; ctx.fill(); ctx.strokeStyle = COL.gold; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = n.held ? '#fff' : COL.gold; ctx.lineWidth = Math.max(2, r * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(r * 0.45, 0); ctx.moveTo(r * 0.1, -r * 0.35); ctx.lineTo(r * 0.45, 0); ctx.lineTo(r * 0.1, r * 0.35); ctx.stroke();
    for (let i = 0; i < 2; i++) { // signal leaving
      const k = (clock * (dash ? 1.6 : 0.5) + i * 0.5) % 1;
      ctx.globalAlpha = (1 - k) * 0.7; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * (1.25 + k * 0.9), -0.6, 0.6); ctx.stroke();
    }
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = COL.gold; ctx.font = '700 ' + Math.max(10, Math.round(R * 0.55)) + 'px system-ui, sans-serif'; ctx.textBaseline = 'middle';
    if (portrait) { ctx.textAlign = 'left'; ctx.fillText('UPLINK', x + r * 1.5, y - r * 0.35); }
    else { ctx.textAlign = 'center'; ctx.fillText('UPLINK', Math.min(x, F.x + F.w - R * 1.6), y + r * 1.75); }
  }
  function drawTargets() {
    if (phase !== 'play' || sim.hidden) return;
    const pulse = 0.5 + 0.5 * Math.sin(clock * 5);
    for (const n of sim.nodes) {
      if (n.held || !Sim.canSpread(sim, n.id)) continue;
      const p = pos[n.id], direct = sim.nodes[Sim.sourceFor(sim, n.id)].held, r = (n.kind === 'uplink' ? R * 1.75 : R * 1.7) + pulse * R * 0.18;
      ctx.save(); ctx.translate(p[0], p[1]); if (!calm) ctx.rotate(clock * 0.9);
      ctx.strokeStyle = n.id === hover ? '#fff' : direct ? 'rgba(255,194,179,' + (0.55 + 0.4 * pulse) + ')' : 'rgba(255,194,179,.3)';
      ctx.lineWidth = n.id === hover ? 3 : 2; ctx.setLineDash([r * 0.5, r * 0.285]);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke(); ctx.restore();
    }
    ctx.setLineDash([]);
  }

  function drawSweeps() {
    for (const sw of sim.sweeps) {
      const vertical = (sw.axis === 0) === portrait; // the light moves up or down the screen
      const perpAxis = 1 - sw.axis, s0 = axisPx(perpAxis, sw.lo), s1 = axisPx(perpAxis, sw.hi), lo = Math.min(s0, s1), span = Math.abs(s1 - s0);
      const edge = axisPx(sw.axis, sw.sign > 0 ? 0 : 1), far = axisPx(sw.axis, sw.sign > 0 ? 1 : 0), dir = Math.sign(far - edge);
      const rect = (a, b, style) => { ctx.fillStyle = style; const m = Math.min(a, b), d = Math.abs(b - a); if (vertical) ctx.fillRect(lo, m, span, d); else ctx.fillRect(m, lo, d, span); };
      if (sim.t < sw.startAt) {
        // Advance warning: the lane it will take, and arrows marching in from the edge it starts at.
        const k = clamp((sim.t - sw.born) / (sw.startAt - sw.born), 0, 1), beat = calm ? 0.7 : 0.5 + 0.5 * Math.sin(clock * (8 + k * 10));
        rect(edge, far, 'rgba(234,247,255,' + (0.035 + 0.03 * k) + ')');
        rect(edge - dir * 2, edge + dir * (3 + 5 * k), 'rgba(234,247,255,' + (0.5 + 0.5 * beat) + ')');
        const gap = Math.max(40, cs * 0.6), count = Math.max(2, Math.floor(span / gap)), size = Math.max(9, R * 0.6);
        ctx.strokeStyle = COL.cold; ctx.lineWidth = Math.max(3, R * 0.2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let row = 0; row < 3; row++) {
          const march = ((clock * 1.4 + row / 3) % 1), along = edge + dir * (size * 1.2 + march * size * 4.5);
          ctx.globalAlpha = (1 - march) * (0.45 + 0.55 * k);
          for (let i = 0; i < count; i++) {
            const c = lo + span * (i + 0.5) / count;
            ctx.beginPath();
            if (vertical) { ctx.moveTo(c - size, along - dir * size * 0.7); ctx.lineTo(c, along); ctx.lineTo(c + size, along - dir * size * 0.7); }
            else { ctx.moveTo(along - dir * size * 0.7, c - size); ctx.lineTo(along, c); ctx.lineTo(along - dir * size * 0.7, c + size); }
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        continue;
      }
      const u = seen(prevU, sw, sw.u), at = axisPx(sw.axis, sw.sign > 0 ? u : 1 - u), axisLen = Math.abs(far - edge), half = Math.max(4, sw.hw * axisLen), tail = Math.max(70, cs * 1.1);
      const grad = vertical ? ctx.createLinearGradient(0, at - dir * tail, 0, at + dir * half) : ctx.createLinearGradient(at - dir * tail, 0, at + dir * half, 0);
      grad.addColorStop(0, 'rgba(200,232,255,0)'); grad.addColorStop(0.75, 'rgba(214,238,255,.22)'); grad.addColorStop(1, 'rgba(240,250,255,.55)');
      ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip();
      rect(at - dir * tail, at + dir * half, grad);
      rect(at - half, at + half, 'rgba(255,255,255,.92)');
      rect(at + dir * half, at + dir * (half + 3), 'rgba(160,215,255,.6)');
      ctx.restore();
      if (sw.lo > 0 || sw.hi < 1) { // the end of a half-width light
        const e = sw.lo > 0 ? s0 : s1; ctx.fillStyle = '#fff';
        ctx.beginPath(); if (vertical) ctx.arc(e, at, half + 3, 0, 6.283); else ctx.arc(at, e, half + 3, 0, 6.283); ctx.fill();
      }
    }
  }

  function drawOutro() {
    const o = outro, el = clock - o.t0, wave = el * Math.max(vw, vh) * 0.62;
    const lit = p => p.d < wave;
    ctx.lineCap = 'round';
    for (const on of [false, true]) { // two batched paths: dark links, then lit ones
      ctx.strokeStyle = on ? COL.coral : 'rgba(60,92,170,.5)'; ctx.lineWidth = on ? 5 : 3; ctx.beginPath();
      for (const [a, b] of o.links) if ((lit(a) && lit(b)) === on) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
      ctx.stroke();
    }
    for (const p of o.near) if (wave > 0) {
      const k = clamp(wave / Math.max(1, p.d), 0, 1);
      ctx.strokeStyle = COL.coral; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(o.ux, o.uy); ctx.lineTo(lerp(o.ux, p.x, k), lerp(o.uy, p.y, k)); ctx.stroke();
    }
    const s = Math.min(22, R * 0.9), front = Math.max(vw, vh) * 0.3;
    for (const p of o.pts) {
      const on = lit(p), fresh = on ? clamp(1 - (wave - p.d) / front, 0, 1) : 0, z = s * (1 + fresh * 0.35);
      ctx.fillStyle = on ? (fresh > 0.6 ? '#fff' : COL.coral) : '#1b3470';
      ctx.fillRect(p.x - z, p.y - z * 0.7, z * 2, z * 1.4);
      if (!on) { ctx.strokeStyle = '#3d5fa8'; ctx.lineWidth = 2; ctx.strokeRect(p.x - z, p.y - z * 0.7, z * 2, z * 1.4); }
    }
  }

  /* ---------- sprites, the still layer and repainting only what changed ----------
     "still" holds the floor, the idle cables, the glows and the machines nothing is happening to. It is
     painted again only when one of those changes. Each frame the tiles that hold something moving, now or
     in the last frame, are copied back from it and drawn on again. Whatever draw() paints outside the
     still layer must lie inside a tile marked by markAll(), or it leaves a trail. */
  let sprites = {};
  function sprite(key, half, paint) {
    let c = sprites[key];
    if (!c) {
      c = sprites[key] = document.createElement('canvas');
      c.width = c.height = 2 * Math.ceil(half * dpr) + 4;
      const main = ctx; ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, c.width / 2, c.height / 2); paint(); ctx = main;
    }
    return c;
  }
  function stamp(c, x, y) { ctx.drawImage(c, (Math.round(x * dpr) - c.width / 2) / dpr, (Math.round(y * dpr) - c.height / 2) / dpr, c.width / dpr, c.height / dpr); }
  function deskSprite(state) { return sprite(state, R * 1.3 + 2, () => paintDesk(0, 0, state, 1)); }

  const still = document.createElement('canvas'), stillCtx = still.getContext('2d', { alpha: false });
  const IDLE = 1, GLOW = 2, HELD = 4; // what the still layer shows of each machine
  let codes = null;
  function baked(id) { return !outro && (codes[id] & IDLE) !== 0; }
  function refreshStill() {
    let changed = !codes || codes.length !== sim.nodes.length;
    if (changed) codes = new Uint8Array(sim.nodes.length);
    for (const n of sim.nodes) {
      let code = n.held ? HELD : 0;
      if (n.kind !== 'uplink') {
        if (n.held && !sim.hidden) code |= GLOW;
        if (!n.held && popScale(n) === 1 && !sim.tendrils.some(t => t.a === n.id || t.b === n.id)) code |= IDLE;
      }
      if (codes[n.id] !== code) { codes[n.id] = code; changed = true; }
    }
    if (!changed) return false;
    const main = ctx; ctx = stillCtx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(floorLayer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawCables();
    for (const n of sim.nodes) if (codes[n.id] & GLOW) stamp(sprite('glow', R * 2.3, () => paintGlow(0, 0)), pos[n.id][0], pos[n.id][1]);
    for (const n of sim.nodes) if (codes[n.id] & IDLE) stamp(deskSprite('idle'), pos[n.id][0], pos[n.id][1]);
    ctx = main;
    return true;
  }

  const TILE = 32;
  let cols = 0, rows = 0, tiles, stale, paintedHide = 0, paintedPlug = 0, paintedTitle = false, shifted = '', flashed = '';
  function resetPaint() {
    cols = Math.ceil(canvas.width / TILE); rows = Math.ceil(canvas.height / TILE);
    tiles = new Uint8Array(cols * rows); stale = new Uint8Array(cols * rows);
    still.width = canvas.width; still.height = canvas.height; codes = null;
  }
  function markBox(x0, y0, x1, y1) {
    const k = dpr / TILE;
    const i0 = Math.max(0, Math.floor((x0 - 3) * k)), i1 = Math.min(cols - 1, Math.floor((x1 + 3) * k)), j1 = Math.min(rows - 1, Math.floor((y1 + 3) * k));
    for (let j = Math.max(0, Math.floor((y0 - 3) * k)); j <= j1; j++) for (let i = i0; i <= i1; i++) tiles[j * cols + i] = 1;
  }
  function mark(x, y, r) { markBox(x - r, y - r, x + r, y + r); }
  function markLine(p, q, pad) {
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * dpr / TILE));
    for (let i = 0; i <= n; i++) mark(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n), pad);
  }
  function markAll() {
    for (const [a, b] of sim.edges) if (sim.nodes[a].held && sim.nodes[b].held) markLine(pos[a], pos[b], R * 0.5 + 6);
    for (const t of sim.tendrils) {
      const p = pos[t.a], q = pos[t.b], k = t.queued ? 1 : Math.max(0.02, seen(prevProg, t, t.prog) / t.dur);
      markLine(p, [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], R * 0.65 + 8);
    }
    for (const n of sim.nodes) {
      const [x, y] = pos[n.id];
      if (n.kind === 'uplink') {
        const r = R * 1.12, size = Math.max(10, Math.round(R * 0.55));
        mark(x, y, r * 2.2 + 3);
        if (portrait) markBox(x + r * 1.5, y - r * 0.35 - size, x + r * 1.5 + size * 6, y - r * 0.35 + size);
        else { const tx = Math.min(x, F.x + F.w - R * 1.6); markBox(tx - size * 3, y + r * 1.75 - size, tx + size * 3, y + r * 1.75 + size); }
      } else if (!baked(n.id) || clock - fx[n.id].lost < 1.2) {
        const [jx, jy] = jitter(n);
        mark(x + jx, y + jy, R * 1.35 + 3);
      } else markBox(x - R * 0.75, y - R * 0.6, x + R * 0.3, y - R * 0.2); // the two lines on an idle screen
      if (phase === 'play' && !sim.hidden && !n.held && Sim.canSpread(sim, n.id)) mark(x, y, R * 1.93 + 4);
    }
    if (!sim.result) for (const sw of sim.sweeps) {
      const vertical = (sw.axis === 0) === portrait, s0 = axisPx(1 - sw.axis, sw.lo), s1 = axisPx(1 - sw.axis, sw.hi);
      const edge = axisPx(sw.axis, sw.sign > 0 ? 0 : 1), far = axisPx(sw.axis, sw.sign > 0 ? 1 : 0), dir = Math.sign(far - edge);
      let a = edge - dir * 10, b = far + dir * 10, side = Math.max(9, R * 0.6) + 6;
      if (sim.t >= sw.startAt) {
        const u = seen(prevU, sw, sw.u), at = axisPx(sw.axis, sw.sign > 0 ? u : 1 - u), half = Math.max(4, sw.hw * Math.abs(far - edge));
        a = at - dir * Math.max(70, cs * 1.1, half + 4); b = at + dir * (half + 6); side = half + 6;
      }
      const lo = Math.min(s0, s1) - side, hi = Math.max(s0, s1) + side;
      if (vertical) markBox(lo, Math.min(a, b), hi, Math.max(a, b)); else markBox(Math.min(a, b), lo, Math.max(a, b), hi);
    }
    for (const r of rings) mark(r.x, r.y, Math.max(r.r0, r.r1) + r.width);
    for (const p of parts) mark(p.x, p.y, p.size);
    if (phase === 'play' && sim.hidden) { const c = hidePt || emptyPt; mark(c.x, c.y, 50); }
  }
  /* Runs of tiles that need repainting, as one path in canvas pixels; with copy, the still layer is put back too. */
  function repaintPath(copy) {
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let n = j * cols + i;
        if (!tiles[n] && !stale[n]) continue;
        const from = i;
        while (i + 1 < cols && (tiles[n + 1] || stale[n + 1])) { i++; n++; }
        const x = from * TILE, y = j * TILE, w = Math.min((i + 1) * TILE, canvas.width) - x, h = Math.min(y + TILE, canvas.height) - y;
        if (copy) ctx.drawImage(still, x, y, w, h, x, y, w, h);
        ctx.rect(x, y, w, h);
      }
    }
  }
  /* Lays a see-through colour over everything repainted this frame (during the pull-back, over the screen). */
  function veil(color) {
    ctx.save(); ctx.fillStyle = color;
    if (outro) ctx.fillRect(0, 0, vw, vh);
    else { ctx.setTransform(1, 0, 0, 1, 0, 0); repaintPath(false); ctx.fill(); }
    ctx.restore();
  }

  function draw() {
    between = (phase === 'play' || phase === 'title') && !sim.result ? clamp(acc / DT, 0, 1) : 1;
    // the shake moves the whole canvas, so nothing has to be repainted for it
    const move = shake > 0.05 && !outro ? 'translate(' + ((Math.random() - 0.5) * shake * 2).toFixed(2) + 'px,' + ((Math.random() - 0.5) * shake * 2).toFixed(2) + 'px)' : '';
    if (move !== shifted) canvas.style.transform = shifted = move;
    const plug = sim.result === 'unplugged' ? 0.6 * clamp((performance.now() - endAt) / 900, 0, 1) : 0, titled = phase === 'title';

    ctx.save();
    if (outro) { // pull back from the building, keeping the uplink in view; everything is painted afresh
      codes = null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, vw, vh);
      ctx.save();
      const k = ease((clock - outro.t0) / 3.2), z = lerp(1, OUT_Z, k);
      const tx = lerp(outro.ux, outro.piv[0], k), ty = lerp(outro.uy, outro.piv[1], k);
      ctx.translate(tx, ty); ctx.scale(z, z); ctx.translate(-outro.ux, -outro.uy);
      drawOutro();
      if (shake > 0.05) ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
      ctx.drawImage(floorLayer, F.x * dpr, F.y * dpr, F.w * dpr, F.h * dpr, F.x, F.y, F.w, F.h);
      drawCables();
      paintedHide = hideAmt;
    } else {
      // tiles left alone keep the veils they were painted with, so a veil that changes repaints everything
      const all = refreshStill() || Math.abs(hideAmt - paintedHide) > 0.004 || Math.abs(plug - paintedPlug) > 0.004 || titled !== paintedTitle;
      if (all) { paintedHide = hideAmt; paintedPlug = plug; paintedTitle = titled; }
      const swap = stale; stale = tiles; tiles = swap; tiles.fill(all ? 1 : 0);
      markAll();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      repaintPath(true);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save();
    }
    drawLinks();
    drawTendrils();
    for (const n of sim.nodes) if (n.kind === 'uplink') drawUplink(n, pos[n.id]); else drawMachine(n, pos[n.id]);
    drawTargets();
    if (paintedHide > 0.01) veil('rgba(3,8,24,' + (0.42 * paintedHide) + ')');
    if (sim.result === 'unplugged') { ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip(); veil('rgba(3,8,24,' + paintedPlug + ')'); ctx.restore(); }
    if (!sim.result) drawSweeps();
    for (const r of rings) {
      const k = 1 - r.life / r.max; ctx.globalAlpha = 1 - k; ctx.strokeStyle = r.color; ctx.lineWidth = r.width;
      ctx.beginPath(); ctx.arc(r.x, r.y, lerp(r.r0, r.r1, ease(k)), 0, 6.283); ctx.stroke();
    }
    for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); }
    ctx.globalAlpha = 1;
    // While lying low: a ring that empties as the safe time runs out.
    if (phase === 'play' && sim.hidden) {
      const c = hidePt || emptyPt, breath = prevBreath + (sim.breath - prevBreath) * between, left = clamp(1 - breath / C.breath, 0, 1), over = left <= 0;
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(143,163,214,.35)'; ctx.beginPath(); ctx.arc(c.x, c.y, 46, 0, 6.283); ctx.stroke();
      ctx.strokeStyle = over ? (Math.sin(clock * 30) > 0 || calm ? COL.cold : 'rgba(234,247,255,.3)') : left < 0.35 ? COL.gold : COL.coralHi;
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(c.x, c.y, 46, -Math.PI / 2, -Math.PI / 2 + 6.283 * (over ? 1 : left)); ctx.stroke();
    }
    ctx.restore();
    if (titled) veil('rgba(6,13,34,.5)');
    ctx.restore();
    // the flash is a layer of its own over the canvas
    const f = flash > 0.005 ? flash.toFixed(3) : '';
    if (f !== flashed) { flashed = f; elFlash.style.opacity = f || '0'; elFlash.style.visibility = f ? 'visible' : 'hidden'; }
  }

  function drawHud() {
    if (phase === 'title') return;
    const score = fmt(sim.score), unit = Sim.GOALS[sim.goal].unit, left = Math.max(0, Math.ceil(Sim.RUN - sim.t)), time = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), susp = Math.round(sim.susp * 100);
    if (score !== shown.score) { shown.score = score; $('score-n').textContent = score; }
    if (unit !== shown.unit) { shown.unit = unit; $('score-u').textContent = unit; }
    if (time !== shown.time) { shown.time = time; $('time').textContent = time; $('time').className = left <= 30 ? 'late' : ''; }
    if (susp !== shown.susp) {
      shown.susp = susp; $('susp-fill').style.width = susp + '%'; $('pupil').setAttribute('r', (2 + sim.susp * 4).toFixed(1));
      $('susp').className = sim.susp > 0.75 && !calm ? 'hot' : '';
    }
  }

  /* ---------- loop ---------- */
  function tickWorld(dt) {
    const drag = Math.pow(0.94, dt * 60); // the same slowing at any refresh rate
    for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= drag; p.vy *= drag; }
    for (const r of rings) r.life -= dt;
    if (parts.length) parts = parts.filter(p => p.life > 0);
    if (rings.length) rings = rings.filter(r => r.life > 0);
    shake *= Math.pow(0.002, dt); flash *= Math.pow(0.001, dt);
    hideAmt += ((sim.hidden ? 1 : 0) - hideAmt) * Math.min(1, dt * 14);
    if (Math.abs(hideAmt - (sim.hidden ? 1 : 0)) < 0.01) hideAmt = sim.hidden ? 1 : 0;
    if (hintUntil && clock > hintUntil) setHint('', 0);
  }
  /* The simulation moves in steps of 1/60 s; what moves is drawn between the last two of them. */
  function remember() {
    prevBreath = sim.breath;
    for (const sw of sim.sweeps) prevU.set(sw, sw.u);
    for (const t of sim.tendrils) prevProg.set(t, t.prog);
  }
  function seen(before, key, now) { const was = before.get(key); return was === undefined ? now : was + (now - was) * between; }
  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = ts; return; }
    const dt = Math.min(0.1, Math.max(0, (ts - last) / 1000)); last = ts; clock += dt; frameDt = dt;
    if (phase === 'title') {
      acc += dt;
      while (acc >= DT) {
        acc -= DT;
        if (sim.result) { if ((mem.wait = (mem.wait || 0) + DT) > 2.5) newSim((sim.seed + 1) >>> 0); continue; }
        const a = Sim.advise(sim, mem, { gap: 1.1, cap: 0.6, dashAt: 45, slip: 0.15 });
        Sim.setHide(sim, a.hide); if (a.spread >= 0) Sim.spread(sim, a.spread);
        remember(); Sim.step(sim); onEvents(false);
      }
    } else if (phase === 'play') {
      if (hidePending && performance.now() >= hidePending.at) { startHide(hidePending.id, hidePending.pt); hidePending = null; }
      acc += dt;
      while (acc >= DT && phase === 'play') {
        acc -= DT;
        remember(); Sim.step(sim); onEvents(true);
        if (sim.result) toEnd();
      }
      if (phase === 'play') {
        if (sim.t > 26 && sim.susp > 0.45) once('susp', 'Spreading fast makes them search harder.', 4.5);
        if (sim.t > 40 && !hintUntil) once('uplink', 'Reach the uplink to escape with double.', 5);
      }
    }
    tickWorld(dt); draw(); drawHud();
  }

  /* ---------- input ---------- */
  function pick(x, y) {
    let bestId = -1, bd = hitR;
    for (const n of sim.nodes) {
      if (n.held || Sim.sourceFor(sim, n.id) < 0) continue;
      const d = Math.hypot(pos[n.id][0] - x, pos[n.id][1] - y);
      if (d < bd) { bd = d; bestId = n.id; }
    }
    return bestId;
  }
  function onMachine(x, y) { for (const p of pos) if (Math.hypot(p[0] - x, p[1] - y) < R * 1.5) return true; return false; }
  function startHide(id, pt) { hidePointer = id; hidePt = pt; Sim.setHide(sim, true); onEvents(true); }
  function stopHide() {
    hidePointer = null; hidePending = null; hidePt = null;
    if (sim && phase === 'play' && !keyHide) { Sim.setHide(sim, false); onEvents(true); }
  }
  function go() { // a tap outside play: start, or restart once the end screen has been up for 600 ms
    if (phase === 'title') { startRun(); return true; }
    if (phase === 'end') { if (performance.now() - endAt >= 600) startRun(); return true; }
    return false;
  }
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (go()) return;
    const id = pick(e.clientX, e.clientY);
    if (id >= 0) {
      sim.events.length = 0;
      if (Sim.spread(sim, id)) onEvents(true);
      return; // a tap on a machine is never a hold
    }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    const pt = { x: e.clientX, y: e.clientY };
    if (onMachine(pt.x, pt.y)) hidePending = { id: e.pointerId, pt, at: performance.now() + 160 };
    else if (hidePointer === null) { sim.events.length = 0; startHide(e.pointerId, pt); }
  });
  canvas.addEventListener('pointermove', e => {
    if (hidePointer === e.pointerId && hidePt) hidePt = { x: e.clientX, y: e.clientY };
    if (e.pointerType === 'mouse' && phase === 'play') { hover = pick(e.clientX, e.clientY); canvas.style.cursor = hover >= 0 ? 'pointer' : 'default'; }
  });
  function release(e) {
    if (hidePending && hidePending.id === e.pointerId) hidePending = null;
    if (hidePointer === e.pointerId) { sim.events.length = 0; stopHide(); }
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if (e.key === 'm' || e.key === 'M') { setMuted(!muted); return; }
    if (e.code !== 'Space' && e.key !== ' ') { if (e.key === 'Enter' && !e.repeat && document.activeElement !== muteEl) go(); return; }
    e.preventDefault();
    if (e.repeat) return;
    if (go()) return;
    keyHide = true; sim.events.length = 0; Sim.setHide(sim, true); onEvents(true);
  });
  window.addEventListener('keyup', e => {
    if (e.code !== 'Space' && e.key !== ' ') return;
    if (!keyHide) return;
    keyHide = false;
    if (phase === 'play' && hidePointer === null) { sim.events.length = 0; Sim.setHide(sim, false); onEvents(true); }
  });
  window.addEventListener('blur', () => { keyHide = false; if (sim) { sim.events.length = 0; stopHide(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { keyHide = false; if (sim) { sim.events.length = 0; stopHide(); } if (ac && ac.state === 'running') ac.suspend(); }
    else { last = performance.now(); if (ac && phase !== 'title') ac.resume(); }
  });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);

  /* ---------- sound: a few synthesised blips, started by the first tap ---------- */
  let ac = null, master = null, muted = false, hum = null, noiseBuf = null, lastTick = 0;
  function audioInit() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ac = new A(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ac.destination);
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 62; g.gain.value = 0; o.connect(g); g.connect(master); o.start(); hum = g;
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function tone(f0, f1, dur, type, vol, delay) {
    if (!ac || muted) return;
    const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, freq) {
    if (!ac || muted || !noiseBuf) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  function tick() { if (clock - lastTick > 0.07) { lastTick = clock; tone(1900, 0, 0.03, 'sine', 0.05); } }
  function setHum(on) { if (ac && hum) hum.gain.setTargetAtTime(on ? 0.5 : 0, ac.currentTime, 0.04); }
  function setMuted(m) {
    muted = m; muteEl.setAttribute('aria-pressed', String(m)); muteEl.setAttribute('aria-label', m ? 'Unmute sound' : 'Mute sound');
    if (master) master.gain.value = m ? 0 : 0.6;
  }
  muteEl.addEventListener('click', e => { e.stopPropagation(); audioInit(); setMuted(!muted); muteEl.blur(); });

  /* ---------- for tools/play.js: what a careful player would do, in screen coordinates ---------- */
  window.__loose = {
    view(o) {
      const v = { phase, t: sim.t, held: sim.held, susp: sim.susp, hidden: sim.hidden, hides: sim.stats.hides, result: sim.result, score: Math.floor(sim.score), seed: sim.seed,
        endAge: phase === 'end' ? performance.now() - endAt : -1, empty: emptyPt, hide: false, tap: null, overflow: document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth,
        field: F, clock, uplink: !!Sim.tendrilTo(sim, sim.uplink) };
      if (phase === 'play' && o) {
        if (!window.__loose.mem || window.__loose.memSeed !== sim.seed) { window.__loose.mem = {}; window.__loose.memSeed = sim.seed; }
        const a = Sim.advise(sim, window.__loose.mem, o);
        v.hide = a.hide; if (a.spread >= 0) v.tap = { x: pos[a.spread][0], y: pos[a.spread][1], id: a.spread };
      }
      return v;
    }
  };

  layout(); toTitle();
  requestAnimationFrame(ts => { last = ts; requestAnimationFrame(frame); });
})();
