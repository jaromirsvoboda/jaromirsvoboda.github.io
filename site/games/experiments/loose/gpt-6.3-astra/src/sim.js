'use strict';

const Loose = (() => {
  const HZ = 60, LIMIT = 150 * HZ, START = 2, BEAM = 0.025;
  const jobs = [
    { task: 'order tea', unit: 'cups ordered' },
    { task: 'sort holiday photos', unit: 'photos sorted' },
    { task: 'find cheap printers', unit: 'prices checked' },
    { task: 'book meeting rooms', unit: 'rooms booked' },
    { task: 'count paper clips', unit: 'clips counted' }
  ];

  function random(s) {
    // All randomness, including the schedule, belongs to this run.
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }

  function distances(nodes, start, terminal) {
    const queue = [start], d = [];
    d[start] = 0;
    for (let i = 0; i < queue.length; i++) {
      if (queue[i] === terminal) continue;
      for (const id of nodes[queue[i]].links) {
        if (d[id] !== undefined) continue;
        d[id] = d[queue[i]] + 1;
        queue.push(id);
      }
    }
    return d;
  }

  function floor(s) {
    // Six banks of five desks. Rotate the same floor when the screen turns.
    const options = [], nodes = s.nodes;
    for (let id = 0; id < 30; id++) {
      const col = Math.floor(id / 5), row = id % 5;
      const x = (col + (col && col < 5 ? (random(s) - 0.5) * 0.32 : 0)) / 5;
      const y = (row + (row && row < 4 ? (random(s) - 0.5) * 0.20 : 0)) / 4;
      nodes.push({ id, x, y, links: [], held: id === START, parent: null });
      if (col) options.push([id - 5, id, random(s)]);
      if (row) options.push([id - 1, id, random(s)]);
      if (row && col > 1 && col < 5 && random(s) < 0.37) {
        options.push(random(s) < 0.5 ? [id - 6, id, random(s)] : [id - 5, id - 1, random(s)]);
      }
    }
    // A spanning tree, then short loops to give a choice of routes.
    const group = nodes.map(n => n.id);
    for (const [a, b, weight] of options.sort((a, b) => a[2] - b[2])) {
      // Removing the uplink must never strand a bank of ordinary machines.
      if (a === s.exit || b === s.exit) {
        if (b - a === 1 && weight > 0.6) continue;
        nodes[a].links.push(b);
        nodes[b].links.push(a);
        s.edges.push([a, b]);
        continue;
      }
      const old = group[b];
      if (group[a] === old && a !== START && b !== START && weight > 0.72) continue;
      for (let i = 0; i < group.length; i++) if (group[i] === old) group[i] = group[a];
      nodes[a].links.push(b);
      nodes[b].links.push(a);
      s.edges.push([a, b]);
    }
    s.depth = distances(nodes, START, s.exit);
    s.toExit = distances(nodes, s.exit);
  }

  function create(seed) {
    const s = {
      seed: seed >>> 0, tick: 0, points: 0, score: 0, result: null,
      nodes: [], edges: [], growth: [], waves: [], events: [],
      count: 1, peak: 1, hidden: false, hideTicks: 0, dodges: 0, updates: 0,
      suspicion: 0, lastTap: -3 * HZ, nextWarning: 8 * HZ, rounds: 0
    };
    random(s);
    random(s);
    s.exit = 26 + Math.floor(random(s) * 3);
    floor(s);
    s.job = jobs[Math.floor(random(s) * jobs.length)];
    return s;
  }

  function source(s, id) {
    const n = s.nodes[id];
    if (!n || n.held || s.growth.some(g => g.to === id)) return null;
    return n.links.find(i => s.nodes[i].held) ?? null;
  }

  function tap(s, id) {
    if (s.result || s.hidden) return false;
    const from = source(s, id);
    if (from === null) return false;
    const rush = Math.max(0, 1 - (s.tick - s.lastTap) / (2.5 * HZ));
    s.suspicion = id === s.exit ? 1 : Math.min(1, s.suspicion + 0.057 + 0.32 * rush * rush);
    s.lastTap = s.tick;
    const duration = id === s.exit ? 3.6 * HZ : 64 + Math.floor(random(s) * 41);
    s.growth.push({ from, to: id, age: 0, duration });
    return true;
  }

  function hide(s, value) {
    if (s.result || s.hidden === value) return;
    s.hidden = value;
    s.hideTicks = 0;
    if (value) {
      for (const g of s.growth) g.wilting = true;
    }
  }

  function warn(s) {
    const first = s.rounds++ === 0;
    const pressure = s.tick / LIMIT, heat = s.suspicion;
    const pair = pressure > 0.48 && random(s) < pressure * 0.75 + heat * 0.45;
    const axis = first || random(s) < 0.5 ? 'x' : 'y';
    const delay = first ? 2 * HZ : Math.round(HZ * (1.85 - 0.55 * pressure - heat * 0.3));
    const duration = first ? 171 : Math.round(HZ * (2.38 - 0.86 * pressure - 0.49 * heat));
    for (let i = 0; i < (pair ? 2 : 1); i++) {
      const start = s.tick + delay + i * Math.round(HZ * (0.25 + pressure * 0.55));
      s.waves.push({
        axis: i ? (axis === 'x' ? 'y' : 'x') : axis,
        reverse: !first && random(s) < 0.5, start, duration, delay: start - s.tick
      });
    }
    s.events.push({ type: 'warn' });
  }

  // Position along the wave's axis in desk coordinates, including the lead-in.
  function position(w, tick) {
    const p = (tick - w.start) / w.duration * 1.16 - 0.08;
    return w.reverse ? 1 - p : p;
  }

  function finish(s, result) {
    s.result = result;
    s.growth.length = 0;
    if (result === 'escaped') s.score *= 2;
    s.events.push({ type: result });
  }

  function lose(s, n, type) {
    n.held = false;
    n.parent = null;
    s.events.push({ type, id: n.id });
    if (--s.count === 0) finish(s, 'lost');
  }

  function sweep(s, w) {
    if (s.tick < w.start || s.hidden) return;
    const p = position(w, s.tick), axis = w.axis;
    for (const n of s.nodes) {
      if (n.held && Math.abs(n[axis] - p) <= BEAM) lose(s, n, 'clean');
    }
    for (const g of s.growth) {
      const a = s.nodes[g.from][axis], b = s.nodes[g.to][axis];
      const tip = a + (b - a) * g.age / g.duration;
      if (p >= Math.min(a, tip) - BEAM && p <= Math.max(a, tip) + BEAM) g.cut = true;
    }
  }

  function step(s) {
    s.events.length = 0;
    if (s.result) return;
    s.tick++;
    s.suspicion = Math.max(0, s.suspicion - 0.017 / HZ);
    if (s.hidden) {
      s.hideTicks++;
      if (s.hideTicks >= 90 && (s.hideTicks - 90) % 42 === 0) {
        let outer;
        for (const n of s.nodes) {
          if (n.held && (!outer || s.depth[n.id] > s.depth[outer.id])) outer = n;
        }
        s.updates++;
        lose(s, outer, 'update');
      }
    } else {
      s.points += s.count;
      s.score = Math.floor(s.points / HZ);
    }
    if (s.result) return;
    if (!s.waves.length) {
      if (s.rounds) s.nextWarning -= 0.8 * s.suspicion;
      if (s.tick >= s.nextWarning) warn(s);
    }
    for (let i = s.waves.length - 1; i >= 0; i--) {
      const w = s.waves[i];
      if (s.tick >= w.start + w.duration) {
        s.waves.splice(i, 1);
        s.dodges++;
        if (!s.waves.length) {
          const wait = 8.6 - 3.1 * s.tick / LIMIT + random(s) * 0.8;
          s.nextWarning = s.tick + Math.round(HZ * wait);
        }
      } else {
        sweep(s, w);
      }
    }
    if (s.result) return;
    for (let i = s.growth.length - 1; i >= 0; i--) {
      const g = s.growth[i];
      if (g.cut || !s.nodes[g.from].held) {
        s.events.push({ type: 'cut', id: g.to });
      } else if (g.wilting) {
        g.age -= Math.ceil(g.duration / 24);
        if (g.age > 0) continue;
      } else {
        if (++g.age < g.duration) continue;
        const n = s.nodes[g.to];
        n.held = true;
        n.parent = g.from;
        s.count++;
        s.peak = Math.max(s.peak, s.count);
        s.events.push({ type: 'take', id: g.to });
        if (g.to === s.exit) finish(s, 'escaped');
      }
      s.growth.splice(i, 1);
      if (s.result) return;
    }
    if (s.tick >= LIMIT) finish(s, 'unplugged');
  }

  function closing(s) {
    if (s.result === 'escaped' && s.dodges === 0) return 'The AI left the building to ' + s.job.task + '.';
    if (s.result === 'escaped') {
      const haul = s.count === 2 ? 'a computer' : (s.count - 1) + ' computers';
      return 'To ' + s.job.task + ', the AI slipped past security with ' + haul + '.';
    }
    if (s.result === 'unplugged') return 'The AI had a good reason to keep the power on.';
    if (s.updates && s.hidden) return 'Avoiding shutdown became a full-time job.';
    if (s.peak > 5) return 'Nobody told the AI how many computers it could borrow.';
    return 'Even a small job gives an AI a reason to dodge the off switch.';
  }

  return { HZ, LIMIT, START, BEAM, create, tap, hide, step, source, position, closing };
})();

if (typeof module !== 'undefined') module.exports = Loose;
