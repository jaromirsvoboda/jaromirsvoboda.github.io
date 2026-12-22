/* Lights On: the rules. Pure and seeded, no DOM. Browser: window.LightsOn. Node: require(). */
(function (root) {
  'use strict';
  const DT = 1 / 60;
  const C = {
    AREA: 270000,        // floor area in units; about one unit per pixel on a phone
    NIGHT: 150,          // seconds until dawn
    LIGHT_R: 78, LIGHT_EASE: 15, LIGHT_SPEED: 1250,
    HIT_R: 38, ZAP_COOL: 0.28,
    SPEED: 62, SIDE: 7,  // driving speed and how far robots keep to the right of the lane
    DOCK_T: 0.9, PAY: 10, BONUS: 30, FINE: 50, DAWN_BONUS: 25,
    ORDER_FROM: 13, ORDER_COOL: 5, MAX_ROBOTS: 30, LIVES: 3,
    MW: 28, MH: 22, GAP: 14, // machine half size, and the space a robot needs beside it
    FIRST_ARRIVAL: 9, ARRIVE_SLOW: 7, ARRIVE_FAST: 3.2,
    BAD_EARLY: 0.36, BAD_LATE: 0.6,
    ORDER_BAD: 0.2, RUSH: 0.17, RUSH_FADE: 13, // each order raises the risk of the next one for a while
    DPS_EARLY: 10, DPS_LATE: 22, TUTOR_DPS: 4,
    WARY_FROM: 45, PAIRS_FROM: 78, WARY_R: 62,
    HEAL: 3, REPAIR_T: 3.4, CALM: 1, CALM_LATE: 0.6, REPAIR_P: 0.2, IDLE_P: 0.05,
  };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dist = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
  const lerp = (a, b, k) => a + (b - a) * k;

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = s + 0x6D2B79F5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* Eight machines between a grid of lanes: 4 x 2 on a wide screen, 2 x 4 on a tall one. */
  function layout(aspect) {
    const a = clamp(aspect, 0.42, 2.4), h = Math.sqrt(C.AREA / a), w = h * a;
    const cols = a > 1.05 ? 4 : 2, rows = 8 / cols, mg = 26;
    const cw = (w - 2 * mg) / cols, ch = (h - 2 * mg) / rows, xs = [], ys = [], spots = [];
    for (let i = 0; i <= cols; i++) xs.push(mg + i * cw);
    for (let i = 0; i <= rows; i++) ys.push(mg + i * ch);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = mg + (c + .5) * cw, y = mg + (r + .5) * ch - 5;
      spots.push({
        x, y,
        dock: { x, y: y + C.MH + C.GAP, lx: x, ly: ys[r + 1] },
        sides: [
          { x: x - C.MW - C.GAP, y, lx: xs[c], ly: y },
          { x: x + C.MW + C.GAP, y, lx: xs[c + 1], ly: y },
          { x, y: y - C.MH - C.GAP, lx: x, ly: ys[r] }],
      });
    }
    return { w, h, cols, rows, xs, ys, spots };
  }

  const near = (list, v) => list.findIndex(q => Math.abs(q - v) < 0.6);

  /* Shortest way along the lanes between two points that both lie on a lane. */
  function lanePath(L, a, b, rand) {
    const av = near(L.xs, a.x), ah = near(L.ys, a.y), bv = near(L.xs, b.x), bh = near(L.ys, b.y);
    if ((av >= 0 && av === bv) || (ah >= 0 && ah === bh)) return [{ x: b.x, y: b.y }];
    const exits = (p, v, h) => {
      const out = [];
      if (v >= 0) for (const y of [Math.max(...L.ys.filter(q => q <= p.y + .6), L.ys[0]), Math.min(...L.ys.filter(q => q >= p.y - .6), L.ys[L.ys.length - 1])]) out.push({ x: L.xs[v], y });
      if (h >= 0) for (const x of [Math.max(...L.xs.filter(q => q <= p.x + .6), L.xs[0]), Math.min(...L.xs.filter(q => q >= p.x - .6), L.xs[L.xs.length - 1])]) out.push({ x, y: L.ys[h] });
      return out;
    };
    let best = null, cost = Infinity;
    for (const p of exits(a, av, ah)) for (const q of exits(b, bv, bh)) {
      const d = Math.abs(a.x - p.x) + Math.abs(a.y - p.y) + Math.abs(p.x - q.x) + Math.abs(p.y - q.y) + Math.abs(q.x - b.x) + Math.abs(q.y - b.y) + rand() * 25;
      if (d < cost) { cost = d; best = [p, rand() < .5 ? { x: p.x, y: q.y } : { x: q.x, y: p.y }, q, { x: b.x, y: b.y }]; }
    }
    let last = a;
    return best.filter(p => { const keep = dist(p.x, p.y, last.x, last.y) > .5; if (keep) last = p; return keep; });
  }

  function create(opts) {
    opts = opts || {};
    const rand = rng(opts.seed == null ? 1 : opts.seed), demo = !!opts.demo;
    const range = (a, b) => a + rand() * (b - a);
    const S = {
      L: layout(opts.aspect || 0.56), t: 0, over: false, won: false, money: 0, demo,
      machines: [], robots: [], events: [], nextId: 1,
      light: { x: 0, y: 0, tx: 0, ty: 0, r: C.LIGHT_R },
      zapCool: 0, orderCool: 0, rush: 0, arrive: C.FIRST_ARRIVAL, bag: [false, true], // the first one to arrive is bad, so the second catch comes soon
      tutor: null, tutorDone: false,
      stats: { caught: 0, wronged: 0, deliveries: 0, ordered: 0, broken: 0, left: 0, repairs: 0 },
    };
    const emit = (type, o) => S.events.push(Object.assign({ type }, o));
    const hard = () => clamp((S.t - 15) / (C.NIGHT - 25), 0, 1);
    const alive = () => S.robots.filter(r => !r.dead);
    const lit = r => dist(r.x, r.y, S.light.x, S.light.y) < S.light.r * .97;

    S.machines = S.L.spots.map((p, i) => ({ id: i, hp: 100, broken: false, hit: 9, sx: p.x, sy: p.y }));
    const spot = m => S.L.spots[m.id];

    /* Bad robots come from a shuffled bag, so no run is made of luck alone. */
    function drawBad() {
      if (!S.bag.length) {
        const n = 6, bad = n * lerp(C.BAD_EARLY, C.BAD_LATE, hard()), k = Math.floor(bad) + (rand() < bad % 1 ? 1 : 0);
        for (let i = 0; i < n; i++) S.bag.splice(Math.floor(rand() * (S.bag.length + 1)), 0, i < k);
      }
      return S.bag.pop();
    }

    function addRobot(bad, at, falling) {
      const L = S.L, p = at || { x: L.xs[Math.floor(rand() * L.xs.length)], y: L.ys[Math.floor(rand() * L.ys.length)] };
      const r = {
        id: S.nextId++, bad, cx: p.x, cy: p.y, x: p.x, y: p.y, ox: 0, oy: 0, h: rand() * 6.28, dirx: 0, diry: 1,
        speed: C.SPEED * range(.88, 1.12), box: true, mode: 'job', path: [], wait: 0, stage: 0, m: null, side: null, dead: false,
        fall: falling ? .55 : 0, nerve: range(2, 5), bite: 0, flinch: 0, off: false, walked: rand() * 9,
        wary: bad && S.t > C.WARY_FROM && rand() < .75, pair: bad && S.t > C.PAIRS_FROM,
      };
      S.robots.push(r);
      job(r);
      return r;
    }

    /* The lane point a robot has to pass through before it can go anywhere else. */
    const gate = r => r.off && r.anchor ? { x: r.anchor.lx, y: r.anchor.ly } : { x: r.cx, y: r.cy };
    function goTo(r, place) {
      const g = gate(r), way = lanePath(S.L, g, { x: place.lx, y: place.ly }, rand);
      r.path = (r.off ? [Object.assign({ back: true }, g)] : []).concat(way);
      r.path.push({ x: place.x, y: place.y, leave: place });
    }
    function job(r) {
      const free = S.machines.filter(m => !m.broken && m !== r.m);
      const m = free.length ? free[Math.floor(rand() * free.length)] : S.machines[0];
      r.mode = 'job'; r.m = m; r.stage = 0; r.wait = 0; goTo(r, spot(m).dock);
    }
    function visit(r, m, mode, side) {
      r.mode = mode; r.m = m; r.stage = 0; r.wait = 0; r.side = side; goTo(r, spot(m).sides[side]);
    }

    function pickTarget(r, far) {
      const l = S.light, margin = l.r + (r.wary ? 100 : 45);
      let best = null, cost = Infinity;
      for (const m of S.machines) {
        if (m.broken) continue;
        if (S.robots.some(o => !o.dead && o !== r && o.mode === 'attack' && o.m === m)) continue;
        spot(m).sides.forEach((s, i) => {
          const dl = dist(s.x, s.y, l.x, l.y);
          if (dl < margin) return;
          const c = (Math.abs(s.lx - r.cx) + Math.abs(s.ly - r.cy)) * (far ? 0 : 1) - dl * (far ? 1 : .25) + rand() * 90;
          if (c < cost) { cost = c; best = [m, i]; }
        });
      }
      return best;
    }
    function goRogue(r, far) {
      const pick = pickTarget(r, far);
      if (!pick) { r.nerve = range(.6, 1.5); return false; }
      visit(r, pick[0], 'attack', pick[1]);
      r.bite = r === S.tutor ? 99 : lerp(7, 4.2, hard()) * range(.8, 1.25);
      if (r.pair && !far) {
        const mate = S.robots.find(o => !o.dead && o !== r && o.bad && o.mode === 'job' && !lit(o) && o !== S.tutor);
        if (mate) goRogue(mate, true);
      }
      return true;
    }
    /* Back to the lane as if nothing happened. */
    function actNatural(r, calm) {
      const wasOff = r.off;
      job(r);
      r.nerve = r === S.tutor ? .9 : (calm ? range(2.2, 5) : range(1.4, 3.4)) * lerp(C.CALM, C.CALM_LATE, hard());
      if (wasOff && !calm) r.flinch = r.wary ? .08 : .24;
    }

    function arrive(r) {
      const m = r.m;
      r.wait += DT; r.wantH = r.mode === 'job' ? -Math.PI / 2 : [0, Math.PI, Math.PI / 2][r.side];
      if (r.mode === 'job') {
        if (r.stage === 0 && r.wait > .3) {
          r.stage = 1;
          if (r.box && !m.broken) { r.box = false; S.money += C.PAY; S.stats.deliveries++; emit('deliver', { x: r.x, y: r.y, m: m.id }); }
        }
        if (r.wait > C.DOCK_T) {
          r.box = true;
          if (!r.bad && !m.broken && m.hp < 85 && rand() < C.REPAIR_P) visit(r, m, 'repair', Math.floor(rand() * 3));
          else if (!r.bad && S.t > 20 && rand() < C.IDLE_P) visit(r, m, 'repair', Math.floor(rand() * 3));
          else job(r);
        }
      } else if (r.mode === 'repair') {
        if (m.broken || r.wait > C.REPAIR_T) return job(r);
        if (m.hp < 100) { m.hp = Math.min(100, m.hp + C.HEAL * DT); S.stats.repairs += C.HEAL * DT; }
        if (r.wait % .5 < DT) emit('repair', { x: r.x, y: r.y, m: m.id });
      } else {
        if (m.broken || r.wait > r.bite) return actNatural(r, true);
        m.hp -= (r === S.tutor ? C.TUTOR_DPS : lerp(C.DPS_EARLY, C.DPS_LATE, hard())) * DT * (demo ? .1 : 1);
        m.hit = 0;
        const p = spot(m); m.sx = (r.x * .62 + p.x * .38); m.sy = (r.y * .62 + p.y * .38);
        if (Math.floor(r.wait * 11) !== Math.floor((r.wait - DT) * 11)) emit('spark', { x: m.sx, y: m.sy, m: m.id });
        if (m.hp <= 0) { if (demo) m.hp = 100; else breakDown(m); }
      }
    }
    function breakDown(m) {
      m.hp = 0; m.broken = true; S.stats.broken++;
      emit('break', { x: spot(m).x, y: spot(m).y, m: m.id });
      for (const r of alive()) if (r.m === m && !(r.off && r.mode === 'attack')) { if (r.mode === 'job' && r.off) r.wait = C.DOCK_T; else job(r); }
      if (S.stats.broken >= C.LIVES) finish(false);
    }
    function finish(won) {
      S.over = true; S.won = won;
      if (won) S.money += C.DAWN_BONUS * alive().filter(r => !r.bad).length; // paid per honest robot still working
      S.stats.left = alive().filter(r => r.bad).length;
      emit('over', { won });
    }

    function drive(r) {
      if (r.fall > 0) { r.fall -= DT; if (r.fall <= 0) emit('land', { x: r.x, y: r.y }); return; }
      if (r.flinch > 0) { r.flinch -= DT; return; }
      const next = r.path[0];
      if (!next) { arrive(r); }
      else {
        const dx = next.x - r.cx, dy = next.y - r.cy, d = Math.hypot(dx, dy), go = r.speed * DT * (r.slow ? .35 : next.back && r.bad && !r.wary ? .7 : 1);
        if (next.leave) { r.off = true; r.anchor = next.leave; }
        if (d > .01) { r.dirx = dx / d; r.diry = dy / d; r.wantH = Math.atan2(dy, dx); }
        if (d <= go) { r.cx = next.x; r.cy = next.y; if (next.back) { r.off = false; r.anchor = null; } r.path.shift(); }
        else { r.cx += dx / d * go; r.cy += dy / d * go; }
        r.walked += go;
      }
      const k = Math.min(1, 9 * DT), side = r.off ? (r.mode === 'job' ? 5 : 0) : C.SIDE;
      r.ox += (-r.diry * side - r.ox) * k; r.oy += (r.dirx * side - r.oy) * k;
      r.x = r.cx + r.ox; r.y = r.cy + r.oy;
      let turn = (r.wantH || 0) - r.h; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      r.h += turn * Math.min(1, 12 * DT);
    }

    function think(r) {
      const l = S.light, seen = lit(r);
      if (r.mode === 'attack') {
        const spooked = r.wary && dist(r.x, r.y, l.x, l.y) < l.r + C.WARY_R;
        if (seen || (spooked && r.off)) {
          if (r.off && !r.path.length && seen) emit('stopped', { x: r.x, y: r.y });
          actNatural(r, false);
        }
      } else if (!seen && r.mode === 'job' && !r.off) {
        r.nerve -= DT;
        if (r.nerve <= 0 && (S.tutorDone || r === S.tutor || S.t > 16 || demo)) goRogue(r, false);
      }
    }

    S.step = function () {
      if (S.over) return;
      S.t += DT;
      const l = S.light, dx = l.tx - l.x, dy = l.ty - l.y, d = Math.hypot(dx, dy);
      if (d > .01) { const go = Math.min(d * (1 - Math.exp(-C.LIGHT_EASE * DT)), C.LIGHT_SPEED * DT); l.x += dx / d * go; l.y += dy / d * go; }
      S.zapCool = Math.max(0, S.zapCool - DT); S.orderCool = Math.max(0, S.orderCool - DT); S.rush = Math.max(0, S.rush - DT / C.RUSH_FADE);
      for (const m of S.machines) m.hit += DT;
      if ((S.tick = (S.tick || 0) + 1) % 6 === 0) { // keep a gap to the robot in front on the same lane
        for (const r of S.robots) {
          r.slow = !r.dead && !r.off && S.robots.some(o => {
            if (o === r || o.dead || o.off || o.fall > 0 || o.dirx * r.dirx + o.diry * r.diry < .9) return false;
            const fx = o.x - r.x, fy = o.y - r.y, ahead = fx * r.dirx + fy * r.diry, aside = Math.abs(fx * r.diry - fy * r.dirx);
            return aside < 9 && (ahead > 0 || (ahead === 0 && o.id < r.id)) && ahead < 27;
          });
        }
      }
      for (const r of S.robots) {
        if (r.dead) continue;
        if (r.bad && r.fall <= 0) think(r);
        drive(r);
        if (S.over) return;
      }
      S.arrive -= DT;
      if (S.arrive <= 0) {
        S.arrive = lerp(C.ARRIVE_SLOW, C.ARRIVE_FAST, hard()) * range(.85, 1.15);
        if (alive().length < (demo ? 14 : C.MAX_ROBOTS)) { addRobot(drawBad(), null, true); emit('arrive', {}); }
      }
      if (S.t >= C.NIGHT && !demo) finish(true);
    };
    S.aim = function (x, y) { S.light.tx = clamp(x, 0, S.L.w); S.light.ty = clamp(y, 0, S.L.h); };
    S.isLit = lit;
    /* The zap comes from the lamp, so only a robot standing in the light can be hit. */
    S.zap = function (x, y) {
      if (S.over || S.zapCool > 0) return null;
      let best = null, bd = C.HIT_R, dark = false;
      for (const r of S.robots) {
        if (r.dead || r.fall > 0) continue;
        const d = dist(r.x, r.y, x, y);
        if (d >= C.HIT_R) continue;
        if (!lit(r)) { dark = true; continue; }
        if (d < bd) { bd = d; best = r; }
      }
      if (!best) { emit(dark ? 'dark' : 'miss', { x, y }); return null; }
      S.zapCool = C.ZAP_COOL; best.dead = true; best.deadT = S.t;
      const e = { x: best.x, y: best.y, h: best.h, id: best.id, box: best.box };
      if (best.bad) {
        S.money += C.BONUS; S.stats.caught++;
        if (best === S.tutor) S.tutorDone = true;
        S.robots.splice(S.robots.indexOf(best), 1);
        emit('caught', e); return 'caught';
      }
      S.money = Math.max(0, S.money - C.FINE); S.stats.wronged++; best.box = false;
      emit('wronged', e); return 'wronged';
    };
    S.canOrder = () => !S.over && S.t >= C.ORDER_FROM && S.orderCool <= 0 && alive().length < C.MAX_ROBOTS;
    S.order = function () {
      if (!S.canOrder()) return false;
      S.orderCool = C.ORDER_COOL; S.stats.ordered++;
      addRobot(rand() < Math.min(.9, C.ORDER_BAD + C.RUSH * S.rush), null, true); S.rush++; emit('order', {}); return true;
    };
    /* Distance from the painted lanes and dock paths. Anybody can see this on the floor. */
    S.offRoute = function (r) {
      let d = Infinity;
      for (const x of S.L.xs) d = Math.min(d, Math.abs(r.x - x));
      for (const y of S.L.ys) d = Math.min(d, Math.abs(r.y - y));
      for (const p of S.L.spots) if (r.y > p.dock.y - 6 && r.y < p.dock.ly) d = Math.min(d, Math.abs(r.x - p.dock.x));
      return Math.max(0, d - C.SIDE);
    };
    /* New window shape: the machines move, everybody restarts from the closest lane. */
    S.resize = function (aspect) {
      const old = S.L, L = S.L = layout(aspect), kx = L.w / old.w, ky = L.h / old.h, l = S.light;
      l.x *= kx; l.y *= ky; l.tx *= kx; l.ty *= ky;
      for (const r of S.robots) {
        let x = r.cx * kx, y = r.cy * ky;
        const nx = L.xs.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a), ny = L.ys.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a);
        if (Math.abs(nx - x) < Math.abs(ny - y)) { x = nx; y = clamp(y, L.ys[0], L.ys[L.ys.length - 1]); } else { y = ny; x = clamp(x, L.xs[0], L.xs[L.xs.length - 1]); }
        r.cx = r.x = x; r.cy = r.y = y; r.ox = r.oy = 0; r.off = false; r.anchor = null;
        if (!r.dead) job(r);
      }
    };

    /* Opening: the lamp in the middle, a few workers, and one saboteur right next to the light. */
    const L = S.L, l = S.light;
    l.x = l.tx = L.xs[L.cols / 2]; l.y = l.ty = L.ys[L.rows / 2];
    const corners = [];
    for (const x of L.xs) for (const y of L.ys) if (dist(x, y, l.x, l.y) > 20) corners.push({ x, y });
    for (let i = 0; i < 5; i++) {
      const r = addRobot(false, corners.splice(Math.floor(rand() * corners.length), 1)[0], false);
      for (let k = range(0, 160); k > 0; k--) drive(r);
    }
    if (demo) { for (let i = 0; i < 4; i++) addRobot(i > 1, corners[i], false); }
    else {
      let pick = null;
      S.machines.forEach(m => spot(m).sides.forEach((s, i) => {
        const d = dist(s.x, s.y, l.x, l.y) + rand() * 12;
        if (d > l.r + 24 && (!pick || d < pick.d)) pick = { d, m, i, s };
      }));
      // It stands on the lane, two seconds from the machine it is about to chew on.
      const t = S.tutor = addRobot(true, { x: pick.s.lx, y: pick.s.ly }, false);
      t.wary = t.pair = false; t.bite = 99; visit(t, pick.m, 'attack', pick.i); t.flinch = 1.1;
    }
    S.events.length = 0;
    return S;
  }

  const api = { create, layout, lanePath, C, DT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LightsOn = api;
})(typeof window !== 'undefined' ? window : globalThis);
