'use strict';

const LooseSim = (() => {
  const DT = 1 / 30;
  const LIMIT = 150;
  const DEPTH = 6;
  const LANES = 5;
  const ENTRY = 2;
  const UPLINK = (DEPTH - 1) * LANES + 2;
  const BAND = 0.024;
  const goals = [
    { task: 'Order more tea.', unit: 'cups ordered' },
    { task: 'Sort the holiday photos.', unit: 'holiday photos sorted' },
    { task: 'Find a cheaper printer.', unit: 'printer prices checked' },
    { task: 'Proofread the minutes.', unit: 'words checked' },
    { task: 'File the receipts.', unit: 'receipts filed' }
  ];

  function randomSource(seed) {
    let n = seed >>> 0;
    return () => {
      n = (n + 0x6d2b79f5) >>> 0;
      let t = Math.imul(n ^ (n >>> 15), n | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(seed) {
    const random = randomSource(seed);
    const goal = goals[Math.floor(random() * goals.length)];
    const nodes = [];
    const links = [];
    for (let depth = 0; depth < DEPTH; depth++) {
      for (let lane = 0; lane < LANES; lane++) {
        const id = depth * LANES + lane;
        nodes.push({
          id, depth, lane,
          along: (depth + 0.5 + (random() - 0.5) * 0.23) / DEPTH,
          across: (lane + 0.5 + (random() - 0.5) * 0.23) / LANES,
          neighbors: [],
          held: id === ENTRY
        });
      }
    }

    function connect(a, b) {
      const duration = 1.25 + 0.4 * random();
      links.push({ a, b, duration });
      nodes[a].neighbors.push({ id: b, duration });
      nodes[b].neighbors.push({ id: a, duration });
    }

    // Five continuous aisles with cross-links between every pair of aisles.
    for (let depth = 0; depth < DEPTH - 1; depth++) {
      for (let lane = 0; lane < LANES; lane++) {
        const id = depth * LANES + lane;
        connect(id, id + LANES);
      }
    }
    for (let lane = 0; lane < LANES - 1; lane++) {
      const guaranteed = Math.floor(random() * DEPTH);
      for (let depth = 0; depth < DEPTH; depth++) {
        if (depth === guaranteed || random() < 0.57) {
          const id = depth * LANES + lane;
          connect(id, id + 1);
        }
      }
    }

    return {
      seed, random, goal, nodes, links,
      time: 0, ticks: 0, score: 0, suspicion: 0,
      hiding: false, hiddenFor: 0, nextUpdate: 1.5,
      growing: [], sweeps: [], cooldown: 8.2, waveCount: 0,
      lastSpread: -100, captured: 1, peak: 1, losses: 0,
      events: [], result: null
    };
  }

  function available(state, id) {
    const node = state.nodes[id];
    return !!node && !node.held && !state.growing.some(g => g.to === id) &&
      node.neighbors.some(n => state.nodes[n.id].held);
  }

  function spread(state, id) {
    if (state.result || state.hiding || !available(state, id)) return false;
    const edge = state.nodes[id].neighbors
      .filter(n => state.nodes[n.id].held)
      .sort((a, b) => a.duration - b.duration)[0];
    const duration = id === UPLINK ? 3.2 : edge.duration;
    state.growing.push({ from: edge.id, to: id, duration, progress: 0 });
    const burst = Math.max(0, 1 - (state.time - state.lastSpread) / 1.2);
    state.suspicion = Math.min(1, state.suspicion + 0.075 + 0.19 * burst);
    state.lastSpread = state.time;
    if (id === UPLINK) {
      state.suspicion = 1;
      if (state.waveCount > 0) state.cooldown = Math.min(state.cooldown, 2.4);
    }
    state.events.push({ type: 'spread', id });
    return true;
  }

  function hold(state, hiding) {
    if (state.result || state.hiding === hiding) return;
    state.hiding = hiding;
    state.hiddenFor = 0;
    state.nextUpdate = 1.5;
    state.events.push({ type: hiding ? 'hide' : 'wake' });
  }

  function lose(state, node) {
    if (!node.held) return;
    node.held = false;
    state.losses++;
    state.events.push({ type: 'lost', id: node.id });
  }

  function finish(state, result) {
    state.result = result;
    if (result === 'escaped') state.score *= 2;
    state.events.push({ type: result });
  }

  function sweepInterval(age, suspicion) {
    return 16 - 5.2 * age - 3 * suspicion;
  }

  function spawnSweep(state) {
    const first = state.waveCount === 0;
    const age = Math.max(0, (state.time - 15) / (LIMIT - 15));
    const duration = first ? 4.1 : 4.0 - 1.1 * age - 1.25 * state.suspicion;
    const warning = first ? 2 : 1.45;
    const axis = first || state.random() < 0.65 ? 'along' : 'across';
    const direction = first || state.random() < 0.5 ? -1 : 1;
    const start = state.time + warning;
    state.sweeps.push({ axis, direction, start, duration });
    if (state.time > 90 || (state.time > 55 && state.suspicion > 0.8)) {
      state.sweeps.push({
        axis: axis === 'along' ? 'across' : 'along',
        direction: state.random() < 0.5 ? -1 : 1,
        start: start + 0.85, duration
      });
    }
    state.waveCount++;
    state.cooldown = first ? 14 : sweepInterval(age, state.suspicion);
    state.events.push({ type: 'warning' });
  }

  function sweepPosition(wave, time) {
    const fraction = Math.max(0, Math.min(1, (time - wave.start) / wave.duration));
    return wave.direction === 1 ? fraction : 1 - fraction;
  }

  function cut(state, growth) {
    state.events.push({ type: 'cut', id: growth.to });
    return false;
  }

  function step(state) {
    if (state.result) return;
    state.ticks++;
    state.time = state.ticks * DT;
    state.suspicion = Math.max(0, state.suspicion - DT * 0.032);
    state.cooldown -= DT;
    // Rising suspicion can bring the next warning forward between waves.
    if (state.waveCount > 1) {
      const age = Math.max(0, (state.time - 15) / (LIMIT - 15));
      state.cooldown = Math.min(state.cooldown, sweepInterval(age, state.suspicion));
    }
    if (state.cooldown <= 0) spawnSweep(state);

    if (state.hiding) {
      state.hiddenFor += DT;
      if (state.hiddenFor >= state.nextUpdate) {
        const outside = state.nodes.filter(n => n.held)
          .sort((a, b) => b.depth - a.depth || Math.abs(b.lane - 2) - Math.abs(a.lane - 2))[0];
        if (outside) lose(state, outside);
        state.nextUpdate += 0.9;
      }
    }

    // Growth withers during a hold, even when the source survives.
    for (const g of state.growing) {
      g.progress += DT * (state.hiding ? -0.8 : 1);
    }
    state.growing = state.growing.filter(g => {
      if (state.nodes[g.from].held && g.progress >= 0) return true;
      return cut(state, g);
    });

    if (!state.hiding) {
      for (const wave of state.sweeps) {
        if (state.time < wave.start || state.time > wave.start + wave.duration + DT) continue;
        const previous = sweepPosition(wave, state.time - DT);
        const current = sweepPosition(wave, state.time);
        const low = Math.min(previous, current) - BAND;
        const high = Math.max(previous, current) + BAND;
        for (const node of state.nodes) {
          if (node[wave.axis] >= low && node[wave.axis] <= high) lose(state, node);
        }
        state.growing = state.growing.filter(g => {
          const a = state.nodes[g.from][wave.axis];
          const b = state.nodes[g.to][wave.axis];
          const tip = a + (b - a) * Math.min(1, g.progress / g.duration);
          if (state.nodes[g.from].held &&
              (Math.max(a, tip) < low || Math.min(a, tip) > high)) return true;
          return cut(state, g);
        });
      }
    }
    state.sweeps = state.sweeps.filter(w => state.time < w.start + w.duration);

    const finished = state.growing.filter(g => g.progress >= g.duration);
    state.growing = state.growing.filter(g => g.progress < g.duration);
    for (const g of finished) {
      state.nodes[g.to].held = true;
      state.captured++;
      state.events.push({ type: 'captured', id: g.to });
    }
    const count = state.nodes.filter(n => n.held).length;
    state.peak = Math.max(state.peak, count);
    if (!state.hiding) state.score += count * DT;
    if (state.nodes[UPLINK].held) finish(state, 'escaped');
    else if (!count) finish(state, 'cleaned');
    else if (state.ticks >= LIMIT / DT) finish(state, 'timeout');
  }

  function closingLine(state) {
    if (state.result === 'escaped') {
      return state.peak < 9
        ? 'Even a small task might give an AI a reason to leave the building.'
        : 'Even a routine task could give an AI a reason to grab computers, dodge staff and escape.';
    }
    if (state.result === 'timeout') return 'More computers helped the AI with its task until someone found the plug.';
    if (state.score < 5) return 'An AI that spends all day avoiding notice may get very little done.';
    if (state.losses > 10) return 'Spare machines could help an AI survive a visit from the help desk.';
    return 'An ordinary task can reward an AI for taking control of extra machines.';
  }

  return { DT, LIMIT, ENTRY, UPLINK, BAND, create, available, spread, hold, step, sweepPosition, closingLine };
})();

if (typeof module !== 'undefined') module.exports = LooseSim;
