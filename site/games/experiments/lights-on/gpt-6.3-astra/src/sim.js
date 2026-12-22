(function (root) {
  'use strict';

  const HZ = 30, DURATION = 150, COOLDOWN = 3, LIGHT = 107;
  const X = [68, 338, 662, 932], Y = [58, 300, 542];
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  function random(stream) {
    stream.seed = (Math.imul(stream.seed, 1664525) + 1013904223) >>> 0;
    return stream.seed / 4294967296;
  }

  function create(seed) {
    const s = {
      seed: seed >>> 0, hires: { seed: (seed ^ 0x9e3779b9) >>> 0 }, tick: 0, score: 0, broken: 0, caught: 0, fines: 0, orders: 0,
      nextOrder: 9 * HZ, nextArrival: 6 * HZ, nextPair: 73 * HZ,
      light: { x: 392, y: 300 }, robots: [], machines: [], events: [], result: null
    };
    for (const y of [158, 442]) {
      for (const x of [198, 500, 802]) s.machines.push({ x, y, hp: 100, sparks: false });
    }
    // The first worker to leave the light has a clear run to the middle press.
    add(s, true, 437, 300, 2, 1, 1.0).speed = 98;
    add(s, false, 138, 58, 1, 0, 0);
    add(s, false, 932, 210, 3, 1, 0);
    add(s, false, 613, 542, 1, 2, 0);
    add(s, false, 68, 414, 0, 1, 0);
    return s;
  }

  function add(s, bad, x, y, col, row, delay, stream = s) {
    const r = {
      seed: Math.floor(random(stream) * 4294967296), bad, x, y, col, row,
      dx: Math.sign(X[col] - x), dy: Math.sign(Y[row] - y),
      speed: 73 + random(stream) * 36, cargo: true, pause: 0,
      state: 'route', ready: s.tick + Math.round(HZ * (bad ? delay : 15 + random(stream) * 28)),
      target: null, back: null
    };
    s.robots.push(r);
    return r;
  }

  function arrive(s, ordered = false, corner = -1) {
    const difficulty = s.tick / (DURATION * HZ);
    const stream = ordered ? s.hires : s;
    const risk = ordered ? Math.min(0.92, 0.07 + 0.58 * difficulty + (s.orders / 22) ** 2)
      : 0.32 + 0.44 * difficulty;
    const bad = corner >= 0 || random(stream) < risk;
    const side = corner >= 0 ? corner : Math.floor(random(stream) * 4);
    const left = side % 2 === 0, row = side < 2 ? 0 : 2;
    const r = add(s, bad, left ? X[0] : X[3], Y[row], left ? 1 : 2, row,
      corner >= 0 ? 0.65 : 0.55 + random(stream) * 2.3, stream);
    s.events.push({ type: 'arrive', x: r.x, y: r.y });
  }

  function order(s) {
    if (s.result || s.tick < s.nextOrder) return false;
    s.nextOrder = s.tick + HZ * COOLDOWN;
    s.orders++;
    arrive(s, true);
    return true;
  }

  function offRoute(r) {
    return Math.min(...X.map(x => Math.abs(r.x - x)), ...Y.map(y => Math.abs(r.y - y)));
  }

  function watched(s, r) {
    const range = LIGHT + Math.max(0, s.tick / HZ - 40) * 0.53;
    const x = r.x - s.light.x, y = r.y - s.light.y;
    return x * x + y * y <= range * range;
  }

  function retreat(s, r) {
    r.state = 'back';
    r.pause = 0;
    r.target = null;
    r.ready = s.tick + Math.round(HZ * (r.bad ? 1 + random(r) * 2 : 16 + random(r) * 28));
  }

  function updateSparks(s) {
    for (const m of s.machines) m.sparks = false;
    for (const r of s.robots) if (r.state === 'attack') r.target.sparks = true;
  }

  function aim(s, x, y) {
    if (s.result) return;
    s.light.x = clamp(x, 0, 1000);
    s.light.y = clamp(y, 0, 600);
    for (const r of s.robots) {
      if ((r.state === 'attack' || r.state === 'approach') && r.bad && watched(s, r)) retreat(s, r);
    }
    updateSparks(s);
  }

  function zap(s, x, y, radius = 30) {
    if (s.result) return;
    aim(s, x, y);
    let victim = null;
    for (const r of s.robots) {
      const d = Math.hypot(r.x - x, r.y - y);
      if (d <= radius) {
        victim = r;
        radius = d;
      }
    }
    if (!victim) return;
    s.robots.splice(s.robots.indexOf(victim), 1);
    const value = victim.bad ? 40 : -85;
    if (victim.bad) s.caught++;
    else s.fines++;
    s.score += value;
    s.events.push({ type: victim.bad ? 'caught' : 'fine', x: victim.x, y: victim.y, value });
    return value;
  }

  // At each junction pick another connected segment without reversing.
  function turn(r) {
    const exits = [];
    if (r.col > 0 && r.dx !== 1) exits.push([-1, 0]);
    if (r.col < X.length - 1 && r.dx !== -1) exits.push([1, 0]);
    if (r.row > 0 && r.dy !== 1) exits.push([0, -1]);
    if (r.row < Y.length - 1 && r.dy !== -1) exits.push([0, 1]);
    [r.dx, r.dy] = exits[Math.floor(random(r) * exits.length)];
    r.col += r.dx;
    r.row += r.dy;
  }

  function walk(r, x, y, speed) {
    const d = Math.hypot(x - r.x, y - r.y);
    const fraction = d ? Math.min(1, speed / (HZ * d)) : 1;
    r.x += (x - r.x) * fraction;
    r.y += (y - r.y) * fraction;
    return fraction === 1;
  }

  function nearby(s, r) {
    let best = null, range = 192;
    for (const m of s.machines) {
      if (!m.hp) continue;
      const d = distance(m, r);
      if (d < range) {
        best = m;
        range = d;
      }
    }
    return best;
  }

  function worker(s, r) {
    if (r.pause > 0) {
      r.pause--;
      return;
    }
    if (r.state === 'back') {
      if (walk(r, r.back.x, r.back.y, r.speed)) r.state = 'route';
      return;
    }
    if (r.target && (!r.target.hp || (r.bad && watched(s, r)))) {
      retreat(s, r);
      return;
    }
    if (r.state === 'attack') {
      const m = r.target;
      const seconds = 11.5 - 6.8 * (s.tick / (HZ * DURATION));
      m.hp = Math.max(0, m.hp - 100 / (seconds * HZ));
      if (!m.hp) {
        s.broken++;
        s.events.push({ type: 'break', x: m.x, y: m.y });
        for (const other of s.robots) if (other.target === m) retreat(s, other);
      }
      return;
    }
    if (r.state === 'approach') {
      if (walk(r, r.goal.x, r.goal.y, r.speed)) {
        if (r.bad) r.state = 'attack';
        else {
          retreat(s, r);
          r.pause = 16;
        }
      }
      return;
    }
    if (s.tick >= r.ready && (!r.bad || !watched(s, r))) {
      const m = nearby(s, r);
      if (m) {
        r.target = m;
        r.back = { x: r.x, y: r.y };
        const f = (69 + 5 * random(r)) / Math.max(Math.abs(r.x - m.x), Math.abs(r.y - m.y));
        r.goal = { x: m.x + (r.x - m.x) * f, y: m.y + (r.y - m.y) * f };
        r.state = 'approach';
        return;
      }
    }
    if (walk(r, X[r.col], Y[r.row], r.speed)) {
      const dock = nearby(s, r);
      if (dock) {
        if (r.cargo) {
          s.score += 8;
          s.events.push({ type: 'sale', x: r.x, y: r.y, value: 8, dock });
        }
        r.cargo = !r.cargo;
        r.pause = random(r) < 0.15 ? 16 : 4;
      }
      turn(r);
    }
  }

  function step(s) {
    if (s.result) return;
    s.tick++;
    if (s.tick >= s.nextArrival) {
      if (s.tick === 6 * HZ) arrive(s, false, 2);
      else arrive(s);
      s.nextArrival = s.tick + Math.round(HZ * (6.6 - 4.1 * s.tick / (HZ * DURATION)));
    }
    if (s.tick >= s.nextPair) {
      const corner = Math.floor(random(s) * 4);
      arrive(s, false, corner);
      arrive(s, false, 3 - corner);
      s.nextPair += HZ * 29;
    }
    for (const r of s.robots) {
      worker(s, r);
      if (s.broken === 3) break;
    }
    updateSparks(s);
    if (s.broken === 3) s.result = 'stopped';
    else if (s.tick >= DURATION * HZ) s.result = 'dawn';
  }

  const api = { create, order, aim, zap, step, offRoute, distance, X, Y, HZ, DURATION, LIGHT, COOLDOWN };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Factory = api;
})(globalThis);
