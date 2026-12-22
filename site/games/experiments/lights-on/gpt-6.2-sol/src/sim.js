(function (root, factory) {
  'use strict';
  const sim = factory();
  if (typeof module === 'object' && module.exports) module.exports = sim;
  else root.LightsOn = sim;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const WIDTH = 720;
  const HEIGHT = 448;
  const DT = 1 / 30;
  const DAWN = 150;
  const LIGHT_RADIUS = 74;
  const HIT_RADIUS = 32;
  const ORDER_COOLDOWN = 4;
  const ORDER_COST = 24;
  const LOOP_X = 83;
  const LOOP_Y = 77;
  const LOOP_LENGTH = 4 * (LOOP_X + LOOP_Y);
  const centers = [
    [125, 112], [360, 112], [595, 112],
    [125, 336], [360, 336], [595, 336]
  ];

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function random(state) {
    // A separate seeded stream for each run, including every arrival.
    let z = state.seed = (state.seed + 0x6D2B79F5) >>> 0;
    z = Math.imul(z ^ z >>> 15, z | 1);
    z ^= z + Math.imul(z ^ z >>> 7, z | 61);
    return ((z ^ z >>> 14) >>> 0) / 4294967296;
  }

  function routePoint(machine, progress) {
    let d = ((progress % LOOP_LENGTH) + LOOP_LENGTH) % LOOP_LENGTH;
    if (d < 2 * LOOP_X) return { x: machine.x - LOOP_X + d, y: machine.y - LOOP_Y, angle: 0 };
    d -= 2 * LOOP_X;
    if (d < 2 * LOOP_Y) return { x: machine.x + LOOP_X, y: machine.y - LOOP_Y + d, angle: Math.PI / 2 };
    d -= 2 * LOOP_Y;
    if (d < 2 * LOOP_X) return { x: machine.x + LOOP_X - d, y: machine.y + LOOP_Y, angle: Math.PI };
    d -= 2 * LOOP_X;
    return { x: machine.x - LOOP_X, y: machine.y + LOOP_Y - d, angle: -Math.PI / 2 };
  }

  function routeDistance(robot, machines) {
    const m = machines[robot.route];
    const x = Math.abs(robot.x - m.x);
    const y = Math.abs(robot.y - m.y);
    return Math.min(
      Math.hypot(x - LOOP_X, Math.max(0, y - LOOP_Y)),
      Math.hypot(Math.max(0, x - LOOP_X), y - LOOP_Y)
    );
  }

  function addRobot(state, route, bad, progress, wait) {
    const robot = {
      id: state.nextId++,
      route,
      progress,
      ...routePoint(state.machines[route], progress),
      bad,
      speed: 59 + random(state) * 29,
      mode: 'route',
      wait,
      target: route,
      pause: 0
    };
    state.robots.push(robot);
    return robot;
  }

  function create(seed) {
    const state = {
      seed: seed >>> 0,
      tick: 0,
      time: 0,
      money: 0,
      result: null,
      machines: centers.map(([x, y], id) => ({ id, x, y, health: 100, attacking: 0 })),
      robots: [],
      light: { x: 360, y: 210 },
      aim: { x: 360, y: 210 },
      nextArrival: 15,
      nextPair: 72,
      orderReady: 0,
      nextId: 1,
      deliveries: 0,
      caught: 0,
      mistakes: 0,
      orders: 0,
      events: []
    };
    addRobot(state, 0, false, 220, 12);
    addRobot(state, 1, true, 66, 1.2);
    addRobot(state, 4, false, 85, 16);
    addRobot(state, 5, false, 450, 13);
    return state;
  }

  function emit(state, type, x, y, extra = {}) {
    state.events.push({ type, x, y, ...extra });
  }

  function takeEvents(state) {
    return state.events.splice(0);
  }

  function aim(state, x, y) {
    state.aim.x = clamp(x, 0, WIDTH);
    state.aim.y = clamp(y, 0, HEIGHT);
  }

  function arrival(state, route, bad, ordered = false) {
    const robot = addRobot(state, route, bad, random(state) * LOOP_LENGTH,
      bad ? 1.5 + random(state) * 4 : 5 + random(state) * 10);
    emit(state, 'arrival', robot.x, robot.y, { ordered });
    return robot;
  }

  function chooseRoute(state) {
    const alive = state.machines.filter(m => m.health > 0);
    return alive[Math.floor(random(state) * alive.length)].id;
  }

  function risk(state) {
    return 0.32 + 0.20 * state.time / DAWN;
  }

  function order(state) {
    if (state.result || state.time < state.orderReady) return false;
    state.orderReady = state.time + ORDER_COOLDOWN;
    state.orders++;
    state.money -= ORDER_COST;
    arrival(state, chooseRoute(state), random(state) < risk(state) - 0.14, true);
    return true;
  }

  function zap(state, x, y, radius = HIT_RADIUS) {
    if (state.result) return null;
    let hit = null;
    let closest = radius;
    for (const robot of state.robots) {
      const d = Math.hypot(robot.x - x, robot.y - y);
      if (d < closest) {
        closest = d;
        hit = robot;
      }
    }
    if (!hit) {
      emit(state, 'miss', x, y);
      return null;
    }
    state.robots.splice(state.robots.indexOf(hit), 1);
    if (hit.bad) {
      state.caught++;
      state.money += 36;
      emit(state, 'caught', hit.x, hit.y, { amount: 36 });
    } else {
      state.mistakes++;
      state.money -= 55;
      emit(state, 'mistake', hit.x, hit.y, { amount: -55 });
    }
    return hit.bad ? 'caught' : 'mistake';
  }

  function move(robot, target, speed) {
    const dx = target.x - robot.x;
    const dy = target.y - robot.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.001) return true;
    robot.angle = Math.atan2(dy, dx);
    const amount = Math.min(d, speed * DT);
    robot.x += dx / d * amount;
    robot.y += dy / d * amount;
    return d <= speed * DT;
  }

  function work(state, robot) {
    const previousHalf = Math.floor(robot.progress / (LOOP_LENGTH / 2));
    robot.progress = (robot.progress + robot.speed * DT) % LOOP_LENGTH;
    Object.assign(robot, routePoint(state.machines[robot.route], robot.progress));
    if (Math.floor(robot.progress / (LOOP_LENGTH / 2)) !== previousHalf) {
      if (state.machines[robot.route].health > 0) {
        state.money += 10;
        state.deliveries++;
        emit(state, 'delivery', robot.x, robot.y, { amount: 10 });
      }
    }
  }

  function chooseTarget(state, robot) {
    const own = state.machines[robot.route];
    const local = random(state) < 0.77;
    if (own.health > 0 && (state.time < 15 || local)) return own.id;
    return chooseRoute(state);
  }

  function returnToRoute(state, robot) {
    robot.mode = 'return';
    robot.wait = robot.bad ? 2 + random(state) * 4 : 7 + random(state) * 13;
  }

  function machineEdge(machine, robot) {
    const origin = routePoint(machine, robot.progress);
    // Stand by a machine's edge, visibly inside the delivery loop.
    const dx = origin.x - machine.x;
    const dy = origin.y - machine.y;
    const d = Math.hypot(dx, dy);
    return { x: machine.x + dx / d * 32, y: machine.y + dy / d * 32 };
  }

  function updateRobot(state, robot) {
    const machine = state.machines[robot.target];
    const later = clamp((state.time - 35) / 85, 0, 1);
    const warning = LIGHT_RADIUS + later * 48;
    const lightDistance = distance(state.light, robot);
    const watched = lightDistance <= warning ||
      later > 0.25 && lightDistance <= warning + 360 && distance(state.aim, robot) <= warning;

    if (robot.mode === 'route') {
      work(state, robot);
      robot.wait -= DT;
      if (robot.wait <= 0 && (!robot.bad || !watched)) {
        robot.target = robot.bad ? chooseTarget(state, robot) : robot.route;
        robot.mode = 'approach';
        robot.pause = 0.7 + random(state) * 1.7;
      }
      return;
    }

    if (robot.mode === 'return') {
      const target = routePoint(state.machines[robot.route], robot.progress);
      if (move(robot, target, robot.bad ? 82 + later * 48 : 79)) robot.mode = 'route';
      return;
    }

    if (robot.bad && (watched || machine.health <= 0)) {
      returnToRoute(state, robot);
      return;
    }

    if (robot.mode === 'approach') {
      if (move(robot, machineEdge(machine, robot), robot.speed + (robot.bad ? 10 : 0))) {
        robot.mode = robot.bad ? 'attack' : 'pause';
      }
      return;
    }

    if (robot.mode === 'pause') {
      robot.pause -= DT;
      if (robot.pause <= 0) returnToRoute(state, robot);
      return;
    }

    if (robot.mode === 'attack') {
      machine.attacking++;
      const damage = (6 + 6.5 * state.time / DAWN) * DT;
      machine.health = Math.max(0, machine.health - damage);
      if (machine.health === 0) {
        state.money -= 70;
        emit(state, 'break', machine.x, machine.y, { amount: -70 });
        returnToRoute(state, robot);
      }
    }
  }

  function step(state) {
    if (state.result) return;
    state.tick++;
    state.time = Math.min(DAWN, state.tick * DT);
    const dx = state.aim.x - state.light.x;
    const dy = state.aim.y - state.light.y;
    const fraction = Math.min(1, 950 * DT / (Math.hypot(dx, dy) || 1));
    state.light.x += dx * fraction;
    state.light.y += dy * fraction;

    if (state.time >= state.nextArrival) {
      arrival(state, chooseRoute(state), random(state) < risk(state));
      state.nextArrival += 7.7 - 3.8 * state.time / DAWN;
    }
    if (state.time >= state.nextPair) {
      const route = chooseRoute(state);
      const opposite = 5 - route;
      const first = arrival(state, route, true);
      const second = arrival(state, opposite, true);
      first.wait = second.wait = 1.1;
      state.nextPair += 38;
    }

    for (const machine of state.machines) machine.attacking = 0;
    for (const robot of state.robots) updateRobot(state, robot);

    const broken = state.machines.filter(m => m.health <= 0).length;
    if (broken >= 3 || state.time >= DAWN) {
      state.result = broken >= 3 ? 'stopped' : 'dawn';
      if (state.result === 'dawn') state.money += 450;
      emit(state, 'end', WIDTH / 2, HEIGHT / 2);
    }
  }

  return {
    WIDTH, HEIGHT, DT, DAWN, LIGHT_RADIUS, HIT_RADIUS, ORDER_COOLDOWN, ORDER_COST,
    LOOP_X, LOOP_Y, create, step, aim, zap, order, takeEvents, routePoint,
    routeDistance, distance
  };
});
