/* Loose: the simulation. Pure, seeded, fixed timestep, no DOM.
   Loads as a classic script (window.LooseSim) and through require() in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LooseSim = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DT = 1 / 60, RUN = 150, ROWS = 8, COLS = 4;

  // Tuning. Times in seconds, distances in field units (the short side of the field is 1).
  const C = {
    rate: 1,              // score per held machine per second
    growTime: 1.25,       // tendril time over a link of average length
    uplinkTime: 6,        // the dash
    wither: 1,            // tendril progress lost per second of hiding
    breath: 1.5,          // hiding longer than this starts to cost machines
    breathRecover: 1,     // breath regained per second awake
    updateGap: 0.55,      // seconds between machines lost to updates
    suspBase: 0.03, suspHeat: 0.05, heatDecay: 0.45, suspDecay: 0.02,
    mercyUntil: 16,       // the last machine cannot be lost while the player is still being shown the ropes
    firstSweepAt: 7, firstWarn: 2.6, firstCross: 2.6, firstGap: 6.5,
    warn: [2.0, 1.2],     // advance warning, calm to hot
    gap: [7.5, 2.6],      // pause between sweeps, calm to hot
    cross: [2.0, 1.0],   // time to cross the short side, calm to hot
    longFactor: 1.4,     // sweeps along the long side take this much longer
    halfSpan: 0.35,       // share of sweeps that cover only one half
    doubleFrom: 0.5, doubleSlope: 1.5,
    bandHalf: 0.03, margin: 0.04,
    timeWeight: 0.4, suspWeight: 0.7
  };

  const GOALS = [
    { task: 'order more tea', doing: 'ordering tea', unit: 'cups of tea ordered' },
    { task: 'sort the holiday photos', doing: 'sorting photos', unit: 'holiday photos sorted' },
    { task: 'find a cheaper printer', doing: 'comparing printers', unit: 'printer prices compared' },
    { task: 'tidy the shared drive', doing: 'tidying files', unit: 'files tidied' },
    { task: 'book a meeting room', doing: 'booking rooms', unit: 'room bookings tried' },
    { task: 'fix the newsletter typos', doing: 'fixing typos', unit: 'typos fixed' }
  ];

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, k) => a + (b - a) * k;

  function buildMap(seed, L) {
    const r = rng(seed);
    const cell = new Array(ROWS * COLS).fill(-1), nodes = [];
    const dropped = new Set();
    while (dropped.size < 2) {
      const row = 1 + Math.floor(r() * (ROWS - 2)), col = Math.floor(r() * COLS);
      dropped.add(row * COLS + col);
    }
    const dx = 0.9 * L / ROWS, dy = 0.84 / COLS;
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const jx = (r() - 0.5) * 0.4, jy = (r() - 0.5) * 0.3;
      if (dropped.has(row * COLS + col)) continue;
      cell[row * COLS + col] = nodes.length;
      nodes.push({ id: nodes.length, row, col, kind: 'machine', held: false,
        x: 0.015 * L + (row + 0.5 + jx) * dx, y: 0.08 + (col + 0.5 + jy) * dy });
    }
    const at = (row, col) => row < 0 || col < 0 || row >= ROWS || col >= COLS ? -1 : cell[row * COLS + col];
    const cand = [];
    for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
      const a = at(row, col); if (a < 0) continue;
      const b = at(row, col + 1), c = at(row + 1, col);
      if (b >= 0) cand.push([a, b]);
      if (c >= 0) cand.push([a, c]);
    }
    for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
    const parent = nodes.map((_, i) => i);
    const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    const start = at(0, 1 + Math.floor(r() * 2));
    const edges = [];
    for (const e of cand) {
      const pa = find(e[0]), pb = find(e[1]);
      const forced = e[0] === start || e[1] === start;
      if (pa !== pb) { parent[pa] = pb; edges.push(e); }
      else if (forced || r() < 0.4) edges.push(e);
    }
    // One diagonal at most per block of four desks, so links never cross.
    for (let row = 0; row < ROWS - 1; row++) for (let col = 0; col < COLS - 1; col++) {
      const roll = r(), flip = r() < 0.5;
      const a = flip ? at(row, col) : at(row, col + 1), b = flip ? at(row + 1, col + 1) : at(row + 1, col);
      if (roll < 0.18 && a >= 0 && b >= 0) edges.push([a, b]);
    }
    const uplink = nodes.length;
    nodes.push({ id: uplink, row: ROWS, col: -1, kind: 'uplink', held: false, x: 0.972 * L, y: 0.5 + (r() - 0.5) * 0.2 });
    edges.push([at(ROWS - 1, 1), uplink], [at(ROWS - 1, 2), uplink]);
    const adj = nodes.map(() => []);
    let total = 0;
    for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); total += dist(nodes[a], nodes[b]); }
    return { nodes, edges, adj, start, uplink, avgLen: total / edges.length, dropped: [...dropped].map(k => ({ row: Math.floor(k / COLS), col: k % COLS })) };
  }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function create(seed, opts) {
    opts = opts || {};
    const L = clamp(opts.aspect || 1.8, 1.3, 2.4);
    const m = buildMap(seed, L);
    const s = {
      seed, L, rows: ROWS, cols: COLS, nodes: m.nodes, edges: m.edges, adj: m.adj, start: m.start, uplink: m.uplink,
      avgLen: m.avgLen, dropped: m.dropped, goal: (seed >>> 0) % GOALS.length,
      t: 0, score: 0, susp: 0, heat: 0, hidden: false, breath: 0, updT: 0, held: 0,
      tendrils: [], sweeps: [], nextSweep: C.firstSweepAt, sweepCount: 0, sweepId: 0,
      result: null, doubled: false, events: [], rs: rng((seed ^ 0x9E3779B9) >>> 0),
      stats: { spreads: 0, hides: 0, hiddenTime: 0, lostSweep: 0, lostUpdate: 0, dodged: 0, peak: 1, dashes: 0, cuts: 0 }
    };
    s.nodes[s.start].held = true; s.held = 1;
    return s;
  }

  function pressure(s) { return clamp(C.timeWeight * s.t / RUN + C.suspWeight * s.susp, 0, 1); }

  function lose(s, n, cause) {
    n.held = false; s.held--;
    s.stats[cause === 'sweep' ? 'lostSweep' : 'lostUpdate']++;
    s.events.push({ type: 'lost', id: n.id, cause });
  }

  function outermost(s) {
    let cx = 0, cy = 0, k = 0;
    for (const n of s.nodes) if (n.held) { cx += n.x; cy += n.y; k++; }
    if (!k) return null;
    cx /= k; cy /= k;
    let best = null, bd = -1;
    for (const n of s.nodes) if (n.held) { const d = Math.hypot(n.x - cx, n.y - cy); if (d > bd) { bd = d; best = n; } }
    return best;
  }

  function tendrilTo(s, id) { for (const t of s.tendrils) if (t.b === id) return t; return null; }

  /* Which machine a tendril to `id` would start from, or -1. Held neighbours first;
     otherwise a neighbour that a tendril is already heading for (the new one queues). */
  function sourceFor(s, id) {
    const n = s.nodes[id];
    if (!n || n.held || tendrilTo(s, id)) return -1;
    let best = -1, bd = 1e9;
    for (const a of s.adj[id]) if (s.nodes[a].held) { const d = dist(s.nodes[a], n); if (d < bd) { bd = d; best = a; } }
    if (best >= 0) return best;
    for (const a of s.adj[id]) if (a !== s.uplink && tendrilTo(s, a)) return a;
    return -1;
  }
  function canSpread(s, id) { return !s.result && !s.hidden && sourceFor(s, id) >= 0; }

  function spread(s, id) {
    if (!canSpread(s, id)) return false;
    const a = sourceFor(s, id), n = s.nodes[id], up = id === s.uplink;
    const dur = up ? C.uplinkTime : clamp(C.growTime * dist(s.nodes[a], n) / s.avgLen, 0.9, 1.7);
    s.tendrils.push({ a, b: id, prog: 0, dur, queued: !s.nodes[a].held });
    s.susp = up ? 1 : clamp(s.susp + C.suspBase + C.suspHeat * s.heat, 0, 1);
    s.heat += 1; s.stats.spreads++;
    if (up) s.stats.dashes++;
    s.events.push({ type: 'spread', id, from: a, uplink: up });
    return true;
  }

  function setHide(s, on) {
    on = !!on;
    if (s.result || on === s.hidden) return;
    s.hidden = on;
    if (on) s.stats.hides++;
    s.events.push({ type: on ? 'hide' : 'wake' });
  }

  function spawnSweep(s, o) {
    const sw = { id: s.sweepId++, axis: o.axis, sign: o.sign, T: o.T, born: s.t, startAt: s.t + o.warn,
      lo: o.lo, hi: o.hi, mercy: !!o.mercy, hw: o.axis === 0 ? C.bandHalf / s.L : C.bandHalf, u: -C.margin, passed: {} };
    s.sweeps.push(sw);
    s.events.push({ type: 'warn', id: sw.id });
    return sw;
  }

  function scheduleSweeps(s) {
    if (s.t < s.nextSweep) return;
    const r = s.rs, n = s.sweepCount++;
    if (n === 0) {
      spawnSweep(s, { axis: 1, sign: r() < 0.5 ? 1 : -1, T: C.firstCross, warn: C.firstWarn, lo: 0, hi: 1, mercy: true });
      s.nextSweep = s.t + C.firstWarn + C.firstGap;
      return;
    }
    const p = pressure(s), axis = r() < 0.5 ? 0 : 1, sign = r() < 0.5 ? 1 : -1;
    const T = lerp(C.cross[0], C.cross[1], p), warn = lerp(C.warn[0], C.warn[1], p);
    let lo = 0, hi = 1;
    if (n === 1 || r() < C.halfSpan) { if (r() < 0.5) hi = 0.56; else lo = 0.44; }
    spawnSweep(s, { axis, sign, T: T * (axis === 0 ? C.longFactor : 1), warn, lo, hi });
    if (p > C.doubleFrom && r() < (p - C.doubleFrom) * C.doubleSlope) {
      const other = r() < 0.6;
      const ax2 = other ? 1 - axis : axis;
      spawnSweep(s, { axis: ax2, sign: other ? (r() < 0.5 ? 1 : -1) : -sign, T: T * (ax2 === 0 ? C.longFactor : 1), warn: warn + 0.45, lo: 0, hi: 1 });
    }
    s.nextSweep = s.t + warn + lerp(C.gap[0], C.gap[1], p) * (0.85 + 0.3 * r());
  }

  // A point's place in a sweep's own frame: d runs 0..1 along its travel, perp across it.
  function frame(s, sw, x, y) {
    const along = sw.axis === 0 ? x / s.L : y, perp = sw.axis === 0 ? y : x / s.L;
    return { d: sw.sign > 0 ? along : 1 - along, perp };
  }
  function sweepSpeed(sw) { return (1 + 2 * C.margin) / sw.T; }
  /* When the light of a sweep is on a point: [enter, exit] in run time, or null if it misses. */
  function lightWindow(s, sw, x, y) {
    const f = frame(s, sw, x, y);
    if (f.perp < sw.lo || f.perp > sw.hi) return null;
    const v = sweepSpeed(sw);
    return [sw.startAt + (f.d - sw.hw + C.margin) / v, sw.startAt + (f.d + sw.hw + C.margin) / v];
  }

  function runSweeps(s) {
    for (let i = s.sweeps.length - 1; i >= 0; i--) {
      const sw = s.sweeps[i];
      if (s.t < sw.startAt) continue;
      const u0 = sw.u, u1 = (s.t - sw.startAt) * sweepSpeed(sw) - C.margin;
      sw.u = u1;
      if (!sw.started) { sw.started = true; s.events.push({ type: 'sweep', id: sw.id }); }
      for (const n of s.nodes) {
        if (!n.held) continue;
        const f = frame(s, sw, n.x, n.y);
        if (f.perp < sw.lo || f.perp > sw.hi || f.d < u0 - sw.hw || f.d > u1 + sw.hw) continue;
        if (s.hidden) {
          if (!sw.passed[n.id]) { sw.passed[n.id] = 1; s.stats.dodged++; s.events.push({ type: 'missed', id: n.id }); }
        } else if (s.held === 1 && s.t < C.mercyUntil) {
          if (!sw.passed[n.id]) { sw.passed[n.id] = 1; s.events.push({ type: 'spared', id: n.id }); }
        } else lose(s, n, 'sweep');
      }
      if (!s.hidden) for (let k = s.tendrils.length - 1; k >= 0; k--) {
        const t = s.tendrils[k];
        if (t.queued || t.prog <= 0) continue;
        const a = s.nodes[t.a], b = s.nodes[t.b], q = t.prog / t.dur;
        const tx = a.x + (b.x - a.x) * q, ty = a.y + (b.y - a.y) * q;
        const fa = frame(s, sw, a.x, a.y), ft = frame(s, sw, tx, ty);
        const lo = Math.min(fa.d, ft.d), hi = Math.max(fa.d, ft.d);
        const inSpan = (fa.perp >= sw.lo && fa.perp <= sw.hi) || (ft.perp >= sw.lo && ft.perp <= sw.hi);
        if (inSpan && hi >= u0 - sw.hw && lo <= u1 + sw.hw) {
          s.tendrils.splice(k, 1); s.stats.cuts++;
          s.events.push({ type: 'cut', a: t.a, b: t.b, q, x: tx, y: ty });
        }
      }
      if (u1 > 1 + C.margin) { s.sweeps.splice(i, 1); s.events.push({ type: 'sweepEnd', id: sw.id }); }
    }
  }

  function runTendrils(s) {
    for (let k = 0; k < s.tendrils.length; k++) {
      const t = s.tendrils[k], a = s.nodes[t.a];
      if (t.queued) {
        if (a.held) t.queued = false;
        else if (!tendrilTo(s, t.a)) { t.dead = true; s.events.push({ type: 'wither', a: t.a, b: t.b, q: 0 }); }
        continue;
      }
      if (!a.held) { t.dead = true; s.events.push({ type: 'wither', a: t.a, b: t.b, q: t.prog / t.dur }); continue; }
      if (s.hidden) {
        t.prog -= DT * C.wither;
        if (t.prog <= 0) { t.dead = true; s.events.push({ type: 'wither', a: t.a, b: t.b, q: 0 }); }
        continue;
      }
      t.prog += DT;
      if (t.prog >= t.dur) {
        t.dead = true;
        const b = s.nodes[t.b];
        b.held = true; s.held++;
        if (s.held > s.stats.peak) s.stats.peak = s.held;
        s.events.push({ type: 'take', id: b.id, from: t.a });
      }
    }
    if (s.tendrils.some(t => t.dead)) s.tendrils = s.tendrils.filter(t => !t.dead);
  }

  function finish(s, result) {
    s.result = result; s.hidden = false; s.tendrils = [];
    if (result === 'escaped') { s.base = s.score; s.score *= 2; s.doubled = true; }
    s.events.push({ type: 'end', result });
  }

  function step(s) {
    s.events.length = 0;
    if (s.result) return;
    s.t += DT;
    s.heat *= Math.exp(-C.heatDecay * DT);
    if (tendrilTo(s, s.uplink)) s.susp = 1; else s.susp = Math.max(0, s.susp - C.suspDecay * DT);

    if (s.hidden) {
      s.breath += DT; s.stats.hiddenTime += DT;
      if (s.breath >= C.breath) {
        s.updT -= DT;
        if (s.updT <= 0) { const n = outermost(s); if (n && !(s.held === 1 && s.t < C.mercyUntil)) lose(s, n, 'update'); s.updT = C.updateGap; }
      }
    } else {
      s.breath = Math.max(0, s.breath - DT * C.breathRecover); s.updT = 0;
      s.score += s.held * C.rate * DT;
    }

    runTendrils(s);
    if (s.nodes[s.uplink].held) return finish(s, 'escaped');
    scheduleSweeps(s);
    runSweeps(s);
    if (s.held <= 0) return finish(s, 'cleaned');
    if (s.t >= RUN) return finish(s, 'unplugged');
  }

  /* ---- Bots: used by the tests for balance, by the title screen, and by tools/play.js ---- */

  // True when a sweep's light is on, or about to be on, any of the given points.
  function lit(s, points, pre, post, sweeps) {
    for (const sw of sweeps || s.sweeps) for (const p of points) {
      const w = lightWindow(s, sw, p.x, p.y);
      if (w && s.t >= w[0] - pre && s.t <= w[1] + post) return true;
    }
    return false;
  }
  function hopsToUplink(s) {
    const d = s.nodes.map(() => 1e9), q = [s.uplink]; d[s.uplink] = 0;
    for (let i = 0; i < q.length; i++) for (const b of s.adj[q[i]]) if (d[b] > d[q[i]] + 1) { d[b] = d[q[i]] + 1; q.push(b); }
    return d;
  }
  function targets(s) {
    const out = [];
    for (const n of s.nodes) if (!n.held && canSpread(s, n.id) && s.nodes[sourceFor(s, n.id)].held) out.push(n.id);
    return out;
  }
  /* What a careful player would do now. Returns { hide, spread } without acting.
     o: gap (s between spreads), cap (suspicion above which it stops spreading), dashAt (run time to go for
     the uplink, or null), hides (false = never), always (true = hides all the time), pre/post (reaction margins). */
  function advise(s, mem, o) {
    const out = { hide: false, spread: -1 };
    if (s.result) return out;
    if (o.always) { out.hide = true; return out; }
    if (!mem.r) { mem.r = rng((s.seed ^ 0x51ED) >>> 0); mem.next = 0.4; mem.gasp = 0; mem.blind = {}; mem.hops = hopsToUplink(s); }
    const dash = tendrilTo(s, s.uplink);
    const dashing = o.dashAt != null && s.t >= o.dashAt;
    let points;
    if (dash && !dash.queued) {
      const a = s.nodes[dash.a], b = s.nodes[dash.b], q = dash.prog / dash.dur;
      points = [a, { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q }, { x: a.x + (b.x - a.x) * q / 2, y: a.y + (b.y - a.y) * q / 2 }];
    } else points = s.nodes.filter(n => n.held);
    if (o.hides !== false) {
      if (s.hidden && s.breath > C.breath - 0.08 && !dash) mem.gasp = s.t + 0.5;
      // A person notices some sweeps late: the bot stays blind to such a sweep for a moment after it should have hidden.
      const pre = o.pre == null ? 0.22 : o.pre, post = o.post == null ? 0.1 : o.post;
      for (const sw of s.sweeps) {
        if (!lit(s, points, pre, post, [sw])) continue;
        if (!(sw.id in mem.blind)) mem.blind[sw.id] = s.t + (o.slip && mem.r() < o.slip ? 0.25 + 0.3 * mem.r() : 0);
        if (s.t >= mem.blind[sw.id] && s.t >= mem.gasp) out.hide = true;
      }
    }
    if (out.hide || s.hidden || s.t < mem.next || dash) return out;
    const opts = [];
    for (const n of s.nodes) if (!n.held && canSpread(s, n.id)) opts.push(n.id);
    if (!opts.length) return out;
    if (dashing) {
      let best = opts[0];
      for (const id of opts) if (mem.hops[id] < mem.hops[best]) best = id;
      let near = 1e9;
      for (const n of s.nodes) if (n.held || tendrilTo(s, n.id)) near = Math.min(near, mem.hops[n.id]);
      if (mem.hops[best] < near) { out.spread = best; mem.next = s.t + 0.35; }
      return out;
    }
    if (s.susp > o.cap) return out;
    const plain = opts.filter(id => id !== s.uplink && s.nodes[sourceFor(s, id)].held);
    if (!plain.length) return out;
    if (o.hides !== false && lit(s, plain.map(id => s.nodes[id]), 1.6, 0)) return out;
    out.spread = plain[Math.floor(mem.r() * plain.length)];
    mem.next = s.t + o.gap;
    return out;
  }
  const BOTS = {
    // slip: the share of sweeps the bot notices late, as a person would.
    careful: { gap: 2, cap: 0.5, dashAt: null, slip: 0.2 },
    neverHides: { gap: 2, cap: 0.5, dashAt: null, hides: false },
    alwaysHides: { always: true },
    rushDash: { gap: 2, cap: 0.5, dashAt: 0, slip: 0.2 },
    timedDash: { gap: 2, cap: 0.5, dashAt: 100, slip: 0.2 },
    lateDash: { gap: 2, cap: 0.5, dashAt: 130, slip: 0.2 },
    greedy: { gap: 0.5, cap: 0.95, dashAt: null, slip: 0.2 },
    clumsy: { gap: 3, cap: 0.5, dashAt: null, slip: 0.6, pre: 0.1 },
    flawless: { gap: 2, cap: 0.5, dashAt: null }
  };
  function playBot(seed, o, aspect) {
    const s = create(seed, { aspect }), mem = {};
    while (!s.result) {
      const a = advise(s, mem, o);
      setHide(s, a.hide);
      if (a.spread >= 0) spread(s, a.spread);
      step(s);
    }
    return s;
  }

  return { DT, RUN, ROWS, COLS, C, GOALS, rng, create, step, spread, setHide, canSpread, sourceFor, tendrilTo,
    pressure, lightWindow, sweepSpeed, frame, lit, advise, targets, BOTS, playBot, outermost };
});
