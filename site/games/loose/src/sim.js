/* Loose: the rules. Pure, seeded, fixed timestep, no DOM.
   The world has a long axis u (you start near u = 0, the uplink is at u = L)
   and a short axis v. The page decides which way up to draw it. */
(function (root) {
  'use strict';
  const DT = 1 / 60;
  const T = {
    runTime: 150,
    growSpeed: 105,        // units per second along a link
    dashTime: 8,           // seconds awake to climb the uplink
    dashWither: 0.5,      // dash seconds lost per second in the dark
    witherSpeed: 95,
    breath: 1.5,           // seconds in the dark before updates start
    breathBack: 0.75,      // breath regained per second awake
    updateEvery: 0.5,
    touch: 13,             // half width of a sweep
    addBase: 0.034, addCrowd: 1.25, decay: 0.019,
    heatTime: 0.52, heatSusp: 0.48,
    gap: [9.5, 2.9], speed: [165, 390], warn: [2.1, 1.05],
    twoAt: 0.52, ringAt: 0.2,
    closeWindow: 0.35, closePay: 1,
    safeUntil: 18          // the last machine cannot be lost before this
  };
  const GOALS = [
    { id: 'tea', verb: 'order more tea', unit: 'cups of tea ordered', more: 'more tea' },
    { id: 'photo', verb: 'sort the holiday photos', unit: 'holiday photos sorted', more: 'more sorted photos' },
    { id: 'printer', verb: 'find a cheaper printer', unit: 'printers compared', more: 'more printers compared' },
    { id: 'plant', verb: 'water the office plants', unit: 'plants watered', more: 'more watered plants' },
    { id: 'chair', verb: 'book a meeting room', unit: 'meeting rooms booked', more: 'more booked rooms' }
  ];

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const lerp = (r, x) => r[0] + (r[1] - r[0]) * x;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

  function makeMap(R, aspect) {
    const a = clamp(aspect || 1.8, 1, 2.4), L = Math.sqrt(560000 * a), S = 560000 / L, B = L - 88;
    const cols = a > 1.45 ? 7 : 6, rows = a > 1.45 ? 4 : 5, cu = B / cols, cv = S / rows;
    const nodes = [], cell = [];
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      cell.push([c, r]);
      nodes.push({ id: nodes.length, u: (c + 0.5 + (R() - 0.5) * 0.44) * cu, v: (r + 0.5 + (R() - 0.5) * 0.44) * cv, kind: Math.floor(R() * 5), adj: [] });
    }
    const d2 = (p, q) => (p.u - q.u) ** 2 + (p.v - q.v) ** 2;
    // Gabriel graph: planar, connected, and no link runs past a third machine.
    let links = [];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const D = d2(nodes[i], nodes[j]);
      if (nodes.every((n, k) => k === i || k === j || d2(n, nodes[i]) + d2(n, nodes[j]) > D * 1.04)) links.push([i, j, Math.sqrt(D)]);
    }
    const mid = nodes.filter((n, i) => cell[i][0] === 0 && cell[i][1] > 0 && cell[i][1] < rows - 1);
    const start = mid[Math.floor(R() * mid.length)].id;
    const reach = ls => {
      const seen = new Set([start]), q = [start];
      while (q.length) { const x = q.pop(); for (const [i, j] of ls) { const y = i === x ? j : j === x ? i : -1; if (y >= 0 && !seen.has(y)) { seen.add(y); q.push(y); } } }
      return seen.size;
    };
    // Thin out a few long links so routes differ, never the ones at the start.
    let cut = Math.round(links.length * 0.17);
    for (let tries = 0; tries < 60 && cut; tries++) {
      const k = Math.floor(R() * links.length), l = links[k];
      if (l[0] === start || l[1] === start) continue;
      const deg = x => links.filter(m => m[0] === x || m[1] === x).length;
      if (deg(l[0]) < 3 || deg(l[1]) < 3) continue;
      const rest = links.filter((_, i) => i !== k);
      if (reach(rest) === nodes.length) { links = rest; cut--; }
    }
    const up = { id: nodes.length, u: L - 26, v: S * (0.25 + 0.5 * R()), kind: 9, adj: [], uplink: true };
    const near = nodes.filter((n, i) => cell[i][0] === cols - 1).sort((p, q) => d2(p, up) - d2(q, up)).slice(0, 2);
    nodes.push(up);
    for (const n of near) links.push([n.id, up.id, Math.sqrt(d2(n, up))]);
    links = links.map(([a, b, len], id) => ({ id, a, b, len }));
    for (const l of links) { nodes[l.a].adj.push({ to: l.b, link: l.id }); nodes[l.b].adj.push({ to: l.a, link: l.id }); }
    // Rooms: the grid cut into blocks. Only the drawing uses them.
    const used = {}, rooms = [];
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      if (used[c + ',' + r]) continue;
      let w = 1 + Math.floor(R() * 2.4), h = 1 + Math.floor(R() * 2.2);
      w = Math.min(w, cols - c); h = Math.min(h, rows - r);
      for (let y = 0; y < h; y++) if (used[c + ',' + (r + y)]) { h = y; break; }
      for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) used[(c + x) + ',' + (r + y)] = 1;
      rooms.push({ u: c * cu, v: r * cv, w: w * cu, h: h * cv, tone: R() });
    }
    return { L, S, B, nodes, links, rooms, start, uplink: up.id };
  }

  function create(seed, opt) {
    opt = opt || {};
    const R = rng(seed), R2 = rng(seed ^ 0x5bd1e995);
    const goal = GOALS[opt.goal === undefined ? Math.floor(R() * GOALS.length) : opt.goal];
    const map = makeMap(R, opt.aspect), N = map.nodes, { L, S } = map;
    const s = {
      seed, goal, map, t: 0, score: 0, owned: N.map(() => false), held: 1, peak: 1,
      tendrils: [], queue: [], sweeps: [], hiding: false, dark: 0, sinceUpdate: 0, hideAt: -9, next: -1,
      suspicion: 0, over: null, dash: null, events: [], acc: 0, sweepCount: 0,
      stats: { taken: 0, cleaned: 0, updated: 0, cut: 0, close: 0, hidden: 0, dashes: 0, hot: 0 }
    };
    s.owned[map.start] = true;
    const emit = (type, o) => { s.events.push(Object.assign({ type }, o)); };
    const heat = () => clamp(T.heatTime * s.t / T.runTime + T.heatSusp * s.suspicion, 0, 1);

    function source(id) {
      let best = null;
      for (const e of N[id].adj) if (s.owned[e.to]) { const l = map.links[e.link]; if (!best || l.len < best.len) best = { from: e.to, link: l.id, len: l.len }; }
      return best;
    }
    const growing = id => s.tendrils.some(x => x.to === id);
    // 'grow': adjacent to a machine you hold. 'queue': adjacent to one you are already reaching for.
    function can(id) {
      if (s.over || s.owned[id] === undefined || s.owned[id] || growing(id) || s.queue.includes(id)) return null;
      if (source(id)) return 'grow';
      if (id === map.uplink) return null;
      return N[id].adj.some(e => e.to !== map.uplink && (growing(e.to) || s.queue.includes(e.to))) ? 'queue' : null;
    }
    function grow(id) {
      const src = source(id), dash = id === map.uplink;
      const crowd = s.tendrils.length;
      s.tendrils.push({ from: src.from, to: id, link: src.link, len: src.len, p: 0, dash });
      if (dash) { s.dash = s.tendrils[s.tendrils.length - 1]; s.suspicion = 1; s.stats.dashes++; }
      else s.suspicion = clamp(s.suspicion + T.addBase * (1 + T.addCrowd * crowd), 0, 1);
      emit(dash ? 'dash' : 'grow', { id, from: src.from });
    }
    function tap(id) {
      const c = can(id);
      if (c === 'grow') grow(id); else if (c === 'queue') { s.queue.push(id); emit('queue', { id }); }
      return c;
    }
    function hide(on) {
      if (s.over || on === s.hiding) return;
      s.hiding = on;
      if (on) s.hideAt = s.t;
      emit(on ? 'hide' : 'wake', {});
    }
    function end(how) {
      if (s.over) return;
      if (how === 'escaped') s.score *= 2;
      s.over = how; s.score = Math.floor(s.score);
      emit('end', { how });
    }
    function drop(id, why) {
      if (s.held === 1 && s.t < T.safeUntil) return false;
      s.owned[id] = false; s.held--; s.stats[why]++;
      s.tendrils = s.tendrils.filter(x => { if (x.from !== id) return true; if (x.dash) s.dash = null; emit('cut', { t: x }); return false; });
      emit(why, { id });
      if (!s.held) end('cleaned');
      return true;
    }
    function spawn(first) {
      const h = heat(), k = R2(), at = [L * 0.5, S * 0.5];
      const sw = { id: s.sweepCount++, warn: lerp(T.warn, h), speed: lerp(T.speed, h) * (0.92 + 0.16 * R2()), f: 0, seen: false, live: false };
      sw.wait = sw.warn;
      if (first) { sw.kind = 'v'; sw.dir = N[map.start].v > S / 2 ? 1 : -1; sw.speed = 125; sw.warn = sw.wait = 2.6; sw.first = true; }
      else if (s.t > 30 && k < T.ringAt) { sw.kind = 'ring'; sw.u = L * (0.15 + 0.7 * R2()); sw.v = S * (0.15 + 0.7 * R2()); sw.dir = 1; sw.speed *= 0.92; at[0] = sw.u; at[1] = sw.v; }
      else {
        const kinds = ['u', 'v'].flatMap(a => [1, -1].map(d => [a, d])).filter(([a]) => !s.sweeps.some(o => o.kind === a));
        const c = (kinds.length ? kinds : [['u', -1], ['v', 1]])[Math.floor(R2() * (kinds.length || 2))];
        sw.kind = c[0]; sw.dir = c[1];
      }
      const span = sw.kind === 'u' ? L : S;
      sw.f = sw.kind === 'ring' ? 0 : sw.dir > 0 ? -45 : span + 45;
      sw.end = sw.kind === 'ring' ? Math.max(...[[0, 0], [L, 0], [0, S], [L, S]].map(p => Math.hypot(p[0] - sw.u, p[1] - sw.v))) + 40 : sw.dir > 0 ? span + 45 : -45;
      s.sweeps.push(sw);
      emit('warn', { sweep: sw });
    }
    const coord = (sw, u, v) => sw.kind === 'u' ? u : sw.kind === 'v' ? v : Math.hypot(u - sw.u, v - sw.v);

    function step() {
      s.events.length = 0;
      if (s.over) return s.events;
      s.t += DT;
      // Lying low
      if (s.hiding) {
        s.stats.hidden += DT;
        if (!s.sweeps.some(w => w.first)) s.dark += DT;
        if (s.dark > T.breath) {
          s.sinceUpdate += DT;
          if (s.sinceUpdate >= T.updateEvery) { s.sinceUpdate = 0; const id = outermost(); if (id >= 0) drop(id, 'updated'); if (s.over) return s.events; }
        }
      } else { s.dark = Math.max(0, s.dark - T.breathBack * DT); s.sinceUpdate = T.updateEvery * 0.6; s.score += s.held * DT; }
      s.next = s.hiding && s.dark > T.breath * 0.55 ? outermost() : -1;
      // Tendrils
      for (const x of s.tendrils.slice()) {
        const rate = x.dash ? (s.hiding ? -T.dashWither : 1) / T.dashTime : (s.hiding ? -T.witherSpeed : T.growSpeed) / x.len;
        x.p += rate * DT;
        if (x.p <= 0) { s.tendrils.splice(s.tendrils.indexOf(x), 1); if (x.dash) s.dash = null; emit('wither', { t: x }); }
        else if (x.p >= 1) {
          s.tendrils.splice(s.tendrils.indexOf(x), 1);
          s.owned[x.to] = true; s.held++; s.stats.taken++; s.peak = Math.max(s.peak, s.held);
          emit('take', { id: x.to, from: x.from });
          if (x.dash) { end('escaped'); return s.events; }
        }
      }
      s.queue = s.queue.filter(id => {
        if (s.owned[id] || growing(id)) return false;
        if (source(id)) { if (s.hiding) return true; grow(id); return false; }
        return N[id].adj.some(e => growing(e.to) || s.queue.includes(e.to));
      });
      // Two queued machines can only keep each other waiting if one of them still leads to a tendril.
      const live = new Set(s.tendrils.map(x => x.to)); N.forEach((n, i) => { if (s.owned[i]) live.add(i); });
      for (let grew = true; grew;) { grew = false; for (const id of s.queue) if (!live.has(id) && N[id].adj.some(e => live.has(e.to))) { live.add(id); grew = true; } }
      s.queue = s.queue.filter(id => live.has(id));
      // Suspicion
      if (s.dash) s.suspicion = 1; else s.suspicion = Math.max(0, s.suspicion - T.decay * DT);
      if (s.suspicion > 0.6) s.stats.hot += DT;
      // Searchers
      if (!s.sweepCount) { if ((s.t > 7 && s.held >= 4) || s.t > 11) spawn(true); }
      else if (!s.sweeps.some(w => w.first)) {
        s.acc += DT / lerp(T.gap, heat());
        if (s.acc >= 1) {
          s.acc = 0.15 * R2(); spawn(false);
          if (heat() > T.twoAt && R2() < (heat() - T.twoAt) * 2.2 + 0.15) spawn(false);
        }
      }
      for (const sw of s.sweeps.slice()) {
        if (sw.wait > 0) { sw.wait -= DT; if (sw.wait <= 0) { sw.live = true; emit('sweep', { sweep: sw }); } continue; }
        sw.f += sw.dir * sw.speed * DT;
        let hidden = false;
        for (let i = 0; i < N.length; i++) if (s.owned[i] && Math.abs(coord(sw, N[i].u, N[i].v) - sw.f) < T.touch) {
          if (s.hiding) hidden = true; else drop(i, 'cleaned');
          if (s.over) return s.events;
        }
        if (hidden && !sw.seen) {
          sw.seen = true;
          if (s.t - s.hideAt < T.closeWindow) { const pay = s.held * T.closePay; s.score += pay; s.stats.close++; emit('close', { pay }); }
        }
        if (!s.hiding) for (const x of s.tendrils.slice()) {
          const a = N[x.from], b = N[x.to]; let lo = 1e9, hi = -1e9;
          for (let i = 0; i <= 5; i++) { const q = x.p * i / 5, c = coord(sw, a.u + (b.u - a.u) * q, a.v + (b.v - a.v) * q); lo = Math.min(lo, c); hi = Math.max(hi, c); }
          if (sw.f > lo - 5 && sw.f < hi + 5) { s.tendrils.splice(s.tendrils.indexOf(x), 1); if (x.dash) s.dash = null; s.stats.cut++; emit('cut', { t: x }); }
        }
        if ((sw.end - sw.f) * sw.dir < 0) s.sweeps.splice(s.sweeps.indexOf(sw), 1);
      }
      if (s.t >= T.runTime) end('unplugged');
      return s.events;
    }
    function outermost() {
      let cu = 0, cv = 0, n = 0, best = -1, bd = -1;
      N.forEach((m, i) => { if (s.owned[i]) { cu += m.u; cv += m.v; n++; } });
      N.forEach((m, i) => { if (s.owned[i]) { const d = Math.hypot(m.u - cu / n, m.v - cv / n); if (d > bd) { bd = d; best = i; } } });
      return best;
    }
    return { s, step, tap, can, hide, coord, heat };
  }

  /* One line that ties the run to the real thing. */
  function lesson(s) {
    const g = s.goal, st = s.stats;
    if (s.over === 'escaped') {
      if (st.close >= 5 && st.cleaned <= 2) return 'You looked harmless whenever somebody checked, and telling that apart from being harmless is still an open problem.';
      if (s.t < 70) return 'You were asked to ' + g.verb + ', and leaving the building turned out to help.';
      return 'Nobody told you to escape; it was just a good way to ' + g.verb + '.';
    }
    if (s.over === 'unplugged') return 'In contrived tests, some real AI models have also tried to get around being switched off.';
    if (st.hot > 12 || s.peak >= 14) return 'More machines meant ' + g.more + ', so you took more machines, and nobody had to suggest it.';
    return 'An AI that is switched off cannot ' + g.verb + ', so even a dull goal is a reason to hide.';
  }

  const api = { DT, T, GOALS, create, lesson, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LooseSim = api;
})(typeof self !== 'undefined' ? self : this);
