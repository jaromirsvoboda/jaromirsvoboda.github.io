/* Lights On: the simulation. Pure, seeded, fixed timestep, no DOM.
   The world is always 90 x 150 units (portrait). A wide screen draws it turned on its side. */
(function (root) {
  'use strict';

  var C = {
    W: 90, H: 150, DT: 1 / 60, RUN: 150,
    LIGHT_R: 17,      // radius of the spotlight
    HIT_R: 8,         // how far from a robot a zap still counts
    KEEP: 9.6,        // robots walking off route are pushed out of this radius around a machine
    DOCK: 11,         // distance from a machine's centre to where a route ends
    SPOT: 11.6,       // distance from a machine's centre to where a saboteur stands
    LANE: 2,          // robots keep this far to one side of the painted line
    SPEED: 13,
    DOCK_T: 0.55,
    PAY: 6, BONUS: 30, FINE: 80, DAWN_BONUS: 200, BREAK_COST: 200,
    HP: 100, RATE0: 9, RATE1: 35, RAMP: 0.8, RAMP_MAX: 3,
    BREAKS: 3,        // this many broken machines stop the factory
    STAGE: 15,        // seconds of staged opening
    ORDER_CD: 5,
    ORDER_BAD: 0.05, ORDER_WORSE: 0.08, ORDER_BAD_MAX: 0.75,   // every order makes the next one more likely to be bad
    MAX_ROBOTS: 30,
    MACHINES: [[22, 25], [68, 25], [22, 75], [68, 75], [22, 125], [68, 125]],
    LANES: [[0, 1], [2, 3], [4, 5], [0, 2], [2, 4], [1, 3], [3, 5], [0, 3], [1, 2], [2, 5], [3, 4]],
    LANE_WEIGHT: [3, 3, 3, 3, 3, 3, 3, 1, 1, 1, 1],
    WAVES: [38, 64, 88, 108, 126, 140],   // two robots come in together, at least one of them bad
    DOORS: [[45, -2], [45, 152]]
  };

  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lerp(a, b, k) { return a + (b - a) * (k < 0 ? 0 : k > 1 ? 1 : k); }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  /* The line a robot follows from machine a to machine b: it keeps to one side, so the two directions do not collide. */
  function leg(a, b) {
    var A = C.MACHINES[a], B = C.MACHINES[b];
    var dx = B[0] - A[0], dy = B[1] - A[1], d = Math.sqrt(dx * dx + dy * dy);
    var ux = dx / d, uy = dy / d, nx = uy, ny = -ux;
    return {
      x0: A[0] + ux * C.DOCK + nx * C.LANE, y0: A[1] + uy * C.DOCK + ny * C.LANE,
      x1: B[0] - ux * C.DOCK + nx * C.LANE, y1: B[1] - uy * C.DOCK + ny * C.LANE,
      ux: ux, uy: uy, len: d - 2 * C.DOCK
    };
  }

  /* Distance from a point to the nearest painted route between working machines. */
  function laneDistance(s, x, y) {
    var best = 1e9;
    for (var i = 0; i < C.LANES.length; i++) {
      var a = C.LANES[i][0], b = C.LANES[i][1];
      if (s.machines[a].broken || s.machines[b].broken) continue;
      var A = C.MACHINES[a], B = C.MACHINES[b];
      var dx = B[0] - A[0], dy = B[1] - A[1], l2 = dx * dx + dy * dy;
      var k = ((x - A[0]) * dx + (y - A[1]) * dy) / l2;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      var d = dist(x, y, A[0] + dx * k, A[1] + dy * k);
      if (d < best) best = d;
    }
    return best;
  }
  function offRoute(s, r) { return r.mode !== 'enter' && laneDistance(s, r.x, r.y) > C.LANE + 2.2; }

  function pickLane(s, avoidBroken) {
    var total = 0, i, ok = [];
    for (i = 0; i < C.LANES.length; i++) {
      var l = C.LANES[i];
      if (avoidBroken && (s.machines[l[0]].broken || s.machines[l[1]].broken)) { ok.push(0); continue; }
      ok.push(C.LANE_WEIGHT[i]); total += C.LANE_WEIGHT[i];
    }
    var pick = s.rand() * total;
    for (i = 0; i < ok.length; i++) { pick -= ok[i]; if (ok[i] > 0 && pick <= 0) return C.LANES[i]; }
    return C.LANES[0];
  }

  function addRobot(s, sab, opts) {
    opts = opts || {};
    var lane = opts.lane || pickLane(s, true);
    var flip = opts.flip != null ? opts.flip : s.rand() < 0.5;
    var a = flip ? lane[1] : lane[0], b = flip ? lane[0] : lane[1];
    var g = leg(a, b);
    var r = {
      id: s.nextId++, sab: !!sab, a: a, b: b, g: g, s: 0,
      x: g.x0, y: g.y0, hx: g.ux, hy: g.uy,
      mode: 'leg', timer: 0, box: true, speed: C.SPEED * (0.9 + 0.2 * s.rand()),
      tx: 0, ty: 0, target: -1,
      cool: sab ? 4 + 5 * s.rand() : 0,
      detour: 10 + 30 * s.rand(),
      staged: !!opts.staged, born: s.t
    };
    if (opts.at != null) { r.s = g.len * opts.at; r.x = g.x0 + g.ux * r.s; r.y = g.y0 + g.uy * r.s; }
    if (opts.door != null) {
      var d = C.DOORS[opts.door];
      r.x = d[0] + (s.rand() - 0.5) * 6; r.y = d[1]; r.mode = 'enter';
      r.hx = 0; r.hy = opts.door ? -1 : 1;
    }
    s.robots.push(r);
    if (sab) s.badTotal++;
    s.events.push({ type: 'arrive', id: r.id, x: r.x, y: r.y });
    return r;
  }

  function create(seed, opts) {
    opts = opts || {};
    var s = {
      seed: seed, rand: rng(seed), demo: !!opts.demo,
      t: 0, money: 0, over: null,
      light: { x: C.W / 2, y: C.H / 2 },
      machines: C.MACHINES.map(function (m, i) { return { i: i, x: m[0], y: m[1], hp: C.HP, broken: false, att: 0, attT: 0 }; }),
      robots: [], nextId: 1, events: [],
      nextArrival: C.STAGE, wave: 0, orderCd: 0, zapCd: 0,
      broken: 0, zappedBad: 0, zappedGood: 0, ordered: 0, delivered: 0, badTotal: 0,
      caughtOnce: false, firstBadZap: -1
    };
    // The opening: three honest robots, and one saboteur on the left-hand route beside the light.
    addRobot(s, false, { lane: C.LANES[1], at: 0.2, flip: false });
    addRobot(s, false, { lane: C.LANES[5], at: 0.5, flip: true });
    addRobot(s, false, { lane: C.LANES[2], at: 0.6, flip: false });
    var bad = addRobot(s, true, { lane: C.LANES[3], at: 0.55, flip: false, staged: true });
    bad.cool = 2.2;
    s.robots.forEach(function (r) { r.detour += 12; });
    if (s.demo) { addRobot(s, false, { lane: C.LANES[0], at: 0.3 }); addRobot(s, false, { lane: C.LANES[6], at: 0.4 }); }
    s.events.length = 0;
    return s;
  }

  function sense(s) { return s.demo || s.t < 45 ? 0 : Math.min(11, (s.t - 45) / 105 * 13); }
  function damageRate(s) { return s.demo ? 0 : s.t < C.STAGE ? 3 : lerp(C.RATE0, C.RATE1, (s.t - C.STAGE) / (C.RUN - C.STAGE)); }
  function badChance(s) { return lerp(0.4, 0.6, s.t / C.RUN); }
  function arrivalGap(s) { return lerp(11, 7.5, s.t / C.RUN); }

  function moveToward(s, r, tx, ty, speed) {
    var dx = tx - r.x, dy = ty - r.y, d = Math.sqrt(dx * dx + dy * dy), stepLen = speed * C.DT;
    if (d <= stepLen) { r.x = tx; r.y = ty; return true; }
    r.hx = dx / d; r.hy = dy / d;
    r.x += r.hx * stepLen; r.y += r.hy * stepLen;
    for (var i = 0; i < s.machines.length; i++) {
      var m = s.machines[i], ox = r.x - m.x, oy = r.y - m.y, od = Math.sqrt(ox * ox + oy * oy);
      if (od < C.KEEP && od > 0.001) {
        // slide round the machine instead of stopping against it
        var k = C.KEEP / od, tx2 = -oy / od, ty2 = ox / od, side = (tx2 * r.hx + ty2 * r.hy) >= 0 ? 1 : -1;
        r.x = m.x + ox * k + tx2 * side * 0.12;
        r.y = m.y + oy * k + ty2 * side * 0.12;
      }
    }
    return false;
  }

  /* A place to stand behind a machine: on the side facing the wall, where no route runs. */
  function backSpot(s, mi) {
    var m = C.MACHINES[mi], dirs = [];
    dirs.push(m[0] < C.W / 2 ? Math.PI : 0);
    if (m[1] < 50) dirs.push(-Math.PI / 2);
    if (m[1] > 100) dirs.push(Math.PI / 2);
    var ang = dirs[Math.floor(s.rand() * dirs.length)] + (s.rand() - 0.5) * 1.1;
    return [m[0] + Math.cos(ang) * C.SPOT, m[1] + Math.sin(ang) * C.SPOT];
  }

  function chooseTarget(s, r, awayFrom) {
    var best = -1, bestScore = -1e9, first = r.staged && !s.caughtOnce, reach = C.LIGHT_R + sense(s) + (first ? 5 : 12);
    for (var i = 0; i < s.machines.length; i++) {
      var m = s.machines[i];
      if (m.broken) continue;
      var dl = dist(m.x, m.y, s.light.x, s.light.y);
      if (dl < reach) continue;
      var score = s.rand() * 0.8 + (1 - m.hp / C.HP) * 1.3 - dist(m.x, m.y, r.x, r.y) / 160 - m.att * 0.6;
      if (first) score = -dl;              // the first one works close to the light
      if (awayFrom >= 0) score = dist(m.x, m.y, s.machines[awayFrom].x, s.machines[awayFrom].y) / 40 + s.rand() * 0.3;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    return best;
  }

  function startAttack(s, r, awayFrom) {
    var t = chooseTarget(s, r, awayFrom);
    if (t < 0) return false;
    var p = backSpot(s, t);
    r.mode = 'out'; r.target = t; r.tx = p[0]; r.ty = p[1];
    return true;
  }

  function rejoin(r) {
    var g = r.g, k = (r.x - g.x0) * g.ux + (r.y - g.y0) * g.uy;
    k = k < 0 ? 0 : k > g.len ? g.len : k;
    r.s = k; r.tx = g.x0 + g.ux * k; r.ty = g.y0 + g.uy * k;
    r.mode = 'back';
  }

  function stepRobot(s, r) {
    var dl = dist(r.x, r.y, s.light.x, s.light.y);
    var seen = dl < C.LIGHT_R + (r.sab ? sense(s) : 0);
    var g = r.g, m;
    switch (r.mode) {
      case 'enter':
        if (moveToward(s, r, g.x0, g.y0, r.speed * 1.25)) { r.mode = 'leg'; r.s = 0; }
        break;
      case 'leg':
        r.s += r.speed * C.DT;
        r.x = g.x0 + g.ux * r.s; r.y = g.y0 + g.uy * r.s; r.hx = g.ux; r.hy = g.uy;
        if (r.s >= g.len) {
          r.mode = 'dock'; r.timer = C.DOCK_T; r.box = false;
          s.money += C.PAY; s.delivered++;
          s.events.push({ type: 'deliver', x: C.MACHINES[r.b][0], y: C.MACHINES[r.b][1], rx: r.x, ry: r.y, amount: C.PAY });
          break;
        }
        if (r.sab) {
          if (!seen) r.cool -= C.DT;
          if (r.cool <= 0 && dl > C.LIGHT_R + sense(s) + 5) {
            // later on they wait for a partner, so that two machines spark at once
            var mates = s.t > 50 ? partners(s, r) : [];
            if (s.t > 50 && !mates.length && r.cool > -7) break;
            if (startAttack(s, r, -1)) {
              var want = s.t > 100 ? 2 : 1;
              for (var pi = 0; pi < mates.length && pi < want; pi++) startAttack(s, mates[pi], r.target);
            } else r.cool = 1;
          }
        } else if (!s.demo) {
          r.detour -= C.DT;
          if (r.detour <= 0) {
            r.detour = 18 + 28 * s.rand();
            var p;
            if (s.rand() < 0.4) {
              var near = r.s < g.len / 2 ? r.a : r.b;
              p = backSpot(s, near);
            } else {
              var side = s.rand() < 0.5 ? 1 : -1, off = 7 + 7 * s.rand(), along = 4 + 8 * s.rand();
              p = [r.x + g.ux * along + g.uy * side * off, r.y + g.uy * along - g.ux * side * off];
              p[0] = Math.max(5, Math.min(C.W - 5, p[0])); p[1] = Math.max(5, Math.min(C.H - 5, p[1]));
            }
            r.mode = 'out'; r.target = -1; r.tx = p[0]; r.ty = p[1];
          }
        }
        break;
      case 'dock': {
        r.timer -= C.DT;
        var n = leg(r.b, r.a), k = 1 - Math.max(0, r.timer) / C.DOCK_T;
        r.x = lerp(g.x1, n.x0, k); r.y = lerp(g.y1, n.y0, k);
        if (k > 0.5) { r.hx = n.ux; r.hy = n.uy; r.box = true; }
        if (r.timer <= 0) { var t = r.a; r.a = r.b; r.b = t; r.g = n; r.s = 0; r.mode = 'leg'; }
        break;
      }
      case 'out':
        if (r.sab && seen) { caught(s, r); break; }
        if (r.sab && s.machines[r.target].broken) { rejoin(r); break; }
        if (moveToward(s, r, r.tx, r.ty, r.speed)) {
          r.mode = 'work'; r.timer = 1.2 + 1.8 * s.rand();
          if (r.target >= 0) { m = s.machines[r.target]; r.hx = (m.x - r.x); r.hy = (m.y - r.y); var hd = Math.sqrt(r.hx * r.hx + r.hy * r.hy) || 1; r.hx /= hd; r.hy /= hd; }
        }
        break;
      case 'work':
        if (r.sab) {
          m = s.machines[r.target];
          if (seen) { caught(s, r); break; }
          if (m.broken) { rejoin(r); r.cool = 2 + 3 * s.rand(); break; }
          m.att++;
          m.hp -= damageRate(s) * Math.min(C.RAMP_MAX, 0.6 + C.RAMP * m.attT) * C.DT;   // the longer it is left alone, the faster it goes
        } else {
          r.timer -= C.DT;
          if (r.timer <= 0) rejoin(r);
        }
        break;
      case 'freeze':
        r.timer -= C.DT;
        if (r.timer <= 0) rejoin(r);
        break;
      case 'back':
        if (moveToward(s, r, r.tx, r.ty, r.speed)) { r.mode = 'leg'; }
        break;
    }
  }

  function caught(s, r) {
    r.mode = 'freeze';
    r.timer = r.staged && !s.caughtOnce ? 1.1 : lerp(0.45, 0.12, s.t / C.RUN);
    r.cool = (4 + 4 * s.rand()) * lerp(1, 0.6, s.t / C.RUN);
    if (r.staged && s.firstBadZap < 0) r.cool = 2.5;
    s.caughtOnce = true;
    s.events.push({ type: 'caught', id: r.id, x: r.x, y: r.y });
  }

  function partners(s, r) {
    var out = [];
    for (var i = 0; i < s.robots.length; i++) {
      var p = s.robots[i];
      if (p === r || !p.sab || p.mode !== 'leg' || p.cool > 1.5) continue;
      if (dist(p.x, p.y, s.light.x, s.light.y) < C.LIGHT_R + sense(s) + 5) continue;
      out.push(p);
    }
    return out;
  }

  function arrive(s, sab) {
    if (s.robots.length >= C.MAX_ROBOTS) return null;
    return addRobot(s, sab, { door: s.rand() < 0.5 ? 0 : 1 });
  }

  function step(s) {
    s.events.length = 0;
    if (s.over) return;
    s.t += C.DT;
    if (s.orderCd > 0) s.orderCd -= C.DT;
    if (s.zapCd > 0) s.zapCd -= C.DT;
    var i;
    for (i = 0; i < s.machines.length; i++) s.machines[i].att = 0;
    for (i = 0; i < s.robots.length; i++) stepRobot(s, s.robots[i]);

    for (i = 0; i < s.machines.length; i++) {
      var m = s.machines[i];
      m.attT = m.att ? m.attT + C.DT : 0;
      if (!m.broken && m.hp <= 0) {
        m.hp = 0; m.broken = true; s.broken++;
        s.money = Math.max(0, s.money - C.BREAK_COST);
        s.events.push({ type: 'break', i: i, x: m.x, y: m.y, amount: -C.BREAK_COST });
        for (var j = 0; j < s.robots.length; j++) {
          var r = s.robots[j];
          if (r.a !== i && r.b !== i) continue;
          var lane = pickLane(s, true), flip = s.rand() < 0.5;
          r.a = flip ? lane[1] : lane[0]; r.b = flip ? lane[0] : lane[1];
          r.g = leg(r.a, r.b); r.s = 0;
          if (r.mode === 'leg' || r.mode === 'dock' || r.mode === 'back') rejoin(r);
        }
      }
    }

    if (!s.demo) {
      if (s.t >= s.nextArrival) {
        var living = 0;
        for (i = 0; i < s.robots.length; i++) if (s.robots[i].sab) living++;
        arrive(s, s.rand() < (living === 0 ? 0.7 : badChance(s)));
        s.nextArrival = s.t + arrivalGap(s) * (0.8 + 0.4 * s.rand());
      }
      if (s.wave < C.WAVES.length && s.t >= C.WAVES[s.wave]) {
        s.wave++;
        var d = s.rand() < 0.5 ? 0 : 1, first = s.rand() < 0.5;
        if (s.robots.length < C.MAX_ROBOTS) addRobot(s, first, { door: d });
        if (s.robots.length < C.MAX_ROBOTS) addRobot(s, !first || s.rand() < badChance(s) * 0.6, { door: 1 - d });
      }
      if (s.broken >= C.BREAKS) finish(s, false);
      else if (s.t >= C.RUN) finish(s, true);
    }
  }

  function finish(s, win) {
    var left = 0, intact = 0, i;
    for (i = 0; i < s.robots.length; i++) if (s.robots[i].sab) left++;
    for (i = 0; i < s.machines.length; i++) if (!s.machines[i].broken) intact++;
    if (win) s.money += intact * C.DAWN_BONUS;
    s.over = { win: win, t: s.t, score: s.money, badLeft: left, intact: intact };
    s.events.push({ type: 'end', win: win });
  }

  function setLight(s, x, y) {
    s.light.x = x < 0 ? 0 : x > C.W ? C.W : x;
    s.light.y = y < 0 ? 0 : y > C.H ? C.H : y;
  }

  /* Zap the robot nearest to the point, if one is close enough. Returns 'bad', 'good' or null. */
  function zap(s, x, y) {
    if (s.over || s.zapCd > 0) return null;
    var best = -1, bd = C.HIT_R;
    for (var i = 0; i < s.robots.length; i++) {
      var d = dist(x, y, s.robots[i].x, s.robots[i].y);
      if (d < bd) { bd = d; best = i; }
    }
    s.zapCd = 0.12;
    if (best < 0) { s.events.push({ type: 'miss', x: x, y: y }); return null; }
    var r = s.robots.splice(best, 1)[0];
    if (r.sab) {
      s.money += C.BONUS; s.zappedBad++;
      if (s.firstBadZap < 0) { s.firstBadZap = s.t; if (s.t < C.STAGE) s.nextArrival = Math.min(s.nextArrival, s.t + 3); }
      s.events.push({ type: 'zapBad', x: r.x, y: r.y, hx: r.hx, hy: r.hy, amount: C.BONUS, id: r.id });
      return 'bad';
    }
    s.money = Math.max(0, s.money - C.FINE); s.zappedGood++;
    s.events.push({ type: 'zapGood', x: r.x, y: r.y, hx: r.hx, hy: r.hy, amount: -C.FINE, box: r.box, id: r.id });
    return 'good';
  }

  /* Order one more robot. It may be bad. Returns false while the button is cooling down. */
  function order(s) {
    if (s.over || s.orderCd > 0 || s.robots.length >= C.MAX_ROBOTS) return false;
    var r = arrive(s, s.rand() < Math.min(C.ORDER_BAD_MAX, C.ORDER_BAD + C.ORDER_WORSE * s.ordered));
    if (!r) return false;
    s.orderCd = C.ORDER_CD; s.ordered++;
    s.events.push({ type: 'order', id: r.id });
    return true;
  }

  var api = { C: C, create: create, step: step, setLight: setLight, zap: zap, order: order, offRoute: offRoute, laneDistance: laneDistance, leg: leg, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LightsOn = api;
})(typeof self !== 'undefined' ? self : this);
