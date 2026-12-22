(function () {
  'use strict';
  const S = window.LightsOn;
  const byId = id => document.getElementById(id);
  const canvas = byId('floor');
  const screenContext = canvas.getContext('2d', { alpha: false });
  let g = screenContext;
  // Kept between frames: the tiled floor, everything that stands still on it, and two lamp gradients.
  const floorLayer = document.createElement('canvas');
  const fixedLayer = document.createElement('canvas');
  const glowSprite = document.createElement('canvas');
  const shadeSprite = document.createElement('canvas');
  // Robot poses before the last step, for drawing between steps.
  const earlier = new WeakMap();
  // What is drawn each frame below and above the darkness, and where it was in the last frame.
  const under = [], over = [];
  let lastBoxes = [];
  let repaintAll = true;
  let paintedBroken = '', paintedReveal = false, paintedLamp = null;
  const overlay = byId('overlay');
  const action = byId('action');
  const orderButton = byId('order');
  const muteButton = byId('mute');
  const feedback = byId('feedback');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  let state = S.create(814);
  let phase = 'start';
  let phaseTime = 0;
  let lastFrame = null;
  let accumulator = 0;
  let visualTime = 0;
  let feedbackTime = 0;
  let shake = 0;
  let particles = [];
  let scraps = [];
  let pulses = [];
  let pointer = null;
  let w = 1, h = 1, sx = 1, sy = 1, unit = 1, portrait = false, dpr = 1;
  let best = null;
  let audio = null;
  let muted = false;
  try {
    const saved = localStorage.getItem('lights-on-best-gpt-6.2-sol');
    if (saved !== null && Number.isFinite(Number(saved))) best = Number(saved);
  } catch (_) {}

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    portrait = h > w;
    sx = w / (portrait ? S.HEIGHT : S.WIDTH);
    sy = h / (portrait ? S.WIDTH : S.HEIGHT);
    unit = Math.min(sx, sy);
    if (!w || !h) return;
    paintFloor();
    paintLamp();
    paintedBroken = '';
    paintedLamp = null;
    repaintAll = true;
    draw();
  }

  function screen(x, y) {
    return portrait ? { x: y * sx, y: x * sy } : { x: x * sx, y: y * sy };
  }

  function world(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / sx;
    const y = (clientY - rect.top) / sy;
    return portrait ? { x: y, y: x } : { x, y };
  }

  function line(a, b, color, width = 1) {
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }

  function circle(x, y, radius, fill, stroke, width = 1) {
    g.beginPath();
    g.arc(x, y, Math.max(0, radius), 0, tau);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }

  function roundRect(x, y, width, height, radius, fill, stroke) {
    g.beginPath();
    g.roundRect(x, y, width, height, radius);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
  }

  // Points the drawing helpers at another canvas while it is being prepared.
  function paintOn(layer, width, height, paint) {
    layer.width = width;
    layer.height = height;
    g = layer.getContext('2d');
    paint();
    g = screenContext;
  }

  function paintFloor() {
    paintOn(floorLayer, canvas.width, canvas.height, () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#29251c';
      g.fillRect(0, 0, w, h);
      const tile = Math.max(20, 32 * unit);
      g.lineWidth = 1;
      g.strokeStyle = '#373126';
      g.beginPath();
      for (let x = tile; x < w; x += tile) { g.moveTo(x, 0); g.lineTo(x, h); }
      for (let y = tile; y < h; y += tile) { g.moveTo(0, y); g.lineTo(w, y); }
      g.stroke();
    });
  }

  function paintLamp() {
    const warmRadius = S.LIGHT_RADIUS * Math.max(sx, sy) * 1.35 * dpr;
    const size = 2 * Math.ceil(warmRadius) + 2;
    paintOn(glowSprite, size, size, () => {
      const c = size / 2;
      const warm = g.createRadialGradient(c, c, 0, c, c, warmRadius);
      warm.addColorStop(0, '#d7a64e70');
      warm.addColorStop(.55, '#deb76535');
      warm.addColorStop(1, '#d7a64e00');
      g.fillStyle = warm;
      g.fillRect(0, 0, size, size);
    });
    const radius = S.LIGHT_RADIUS;
    const width = 2 * Math.ceil(radius * 1.16 * sx * dpr) + 2;
    const height = 2 * Math.ceil(radius * 1.16 * sy * dpr) + 2;
    paintOn(shadeSprite, width, height, () => {
      // The logical circle is transformed with the same axes as the field.
      g.translate(width / 2, height / 2);
      g.scale(sx * dpr, sy * dpr);
      const shade = g.createRadialGradient(0, 0, radius * .57, 0, 0, radius * 1.16);
      shade.addColorStop(0, '#0b090600');
      shade.addColorStop(.68, '#0b090611');
      shade.addColorStop(1, '#0b0906a5');
      g.fillStyle = shade;
      g.fillRect(-width / sx / dpr, -height / sy / dpr, 2 * width / sx / dpr, 2 * height / sy / dpr);
      g.beginPath(); g.arc(0, 0, radius, 0, tau);
      g.strokeStyle = '#f7d98538'; g.lineWidth = 1.3; g.stroke();
    });
  }

  // Conveyors and machine bodies, redrawn only on resize or when a machine breaks or is new again.
  function paintFixed() {
    paintOn(fixedLayer, canvas.width, canvas.height, () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const m of state.machines) drawLoop(m);
      for (const m of state.machines) drawMachine(m);
    });
  }

  function drawLoop(m) {
    const a = screen(m.x - S.LOOP_X, m.y - S.LOOP_Y);
    const b = screen(m.x + S.LOOP_X, m.y + S.LOOP_Y);
    const width = b.x - a.x, height = b.y - a.y;
    const p = screen(m.x, m.y);
    roundRect(a.x - 12 * unit, a.y - 12 * unit, width + 24 * unit, height + 24 * unit,
      9 * unit, '#25221930', '#49402d');
    g.strokeStyle = '#6f6045';
    g.lineWidth = 19 * unit;
    g.lineJoin = 'round';
    g.strokeRect(a.x, a.y, width, height);
    g.strokeStyle = '#343026';
    g.lineWidth = 15 * unit;
    g.strokeRect(a.x, a.y, width, height);
    g.strokeStyle = '#9b8559';
    g.lineWidth = Math.max(1, 1.3 * unit);
    g.setLineDash([6 * unit, 8 * unit]);
    g.strokeRect(a.x, a.y, width, height);
    g.setLineDash([]);
    // The four small chevrons indicate the direction of the conveyor loop.
    for (const progress of [S.LOOP_X, 2 * S.LOOP_X + S.LOOP_Y,
      3 * S.LOOP_X + 2 * S.LOOP_Y, 4 * S.LOOP_X + 3 * S.LOOP_Y]) {
      const point = S.routePoint(m, progress);
      const q = screen(point.x, point.y);
      g.save();
      g.translate(q.x, q.y);
      g.rotate(portrait ? Math.PI / 2 - point.angle : point.angle);
      g.beginPath();
      g.moveTo(-4 * unit, -4 * unit);
      g.lineTo(1 * unit, 0);
      g.lineTo(-4 * unit, 4 * unit);
      g.strokeStyle = '#c9ae71';
      g.lineWidth = 1.6 * unit;
      g.stroke();
      g.restore();
    }
    // Loading docks at the two points where a robot picks up or drops a box.
    for (const direction of [-1, 1]) {
      const q = screen(m.x + direction * (S.LOOP_X - 21), m.y + direction * (S.LOOP_Y - 21));
      roundRect(q.x - 12 * unit, q.y - 12 * unit, 24 * unit, 24 * unit, 3 * unit, '#514531', '#9d875d');
      roundRect(q.x - 7 * unit, q.y - 7 * unit, 14 * unit, 14 * unit, 2 * unit, '#8a623a', '#dab078');
      line({ x: q.x - 5 * unit, y: q.y }, { x: q.x + 5 * unit, y: q.y }, '#d5a565', unit);
    }
    g.fillStyle = '#a6916d';
    g.textAlign = 'center';
    g.font = `700 ${Math.max(9, 10 * unit)}px system-ui`;
    g.fillText(String(m.id + 1).padStart(2, '0'), p.x, p.y - 37 * unit);
  }

  function drawMachine(m) {
    const p = screen(m.x, m.y);
    g.save();
    g.translate(p.x, p.y);
    g.scale(unit, unit);
    const broken = m.health <= 0;
    roundRect(-29, -29, 58, 64, 5, '#14120f');
    roundRect(-28, -30, 56, 56, 5, broken ? '#3d302a' : '#655a47', '#a28d63');
    roundRect(-23, -25, 46, 46, 3, broken ? '#231b18' : '#332f25', '#b19b6f');
    g.strokeStyle = broken ? '#78594b' : '#80704c';
    g.lineWidth = 2;
    for (let i = -15; i <= 15; i += 6) {
      g.beginPath();
      g.moveTo(i, -20); g.lineTo(i, -11); g.stroke();
    }
    // A working wheel turns, so it is drawn every frame instead.
    if (broken) drawWheel(0, '#59443a');
    for (const x of [-23, 23]) for (const y of [-25, 21]) circle(x, y, 2, '#c6b28b');
    if (broken) {
      g.strokeStyle = '#ff9276';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(-13, -9); g.lineTo(13, 17); g.moveTo(13, -9); g.lineTo(-13, 17); g.stroke();
    } else {
      circle(17, 15, 3, '#d9d89a');
    }
    g.restore();
  }

  function drawWheel(spin, blades) {
    g.save();
    g.translate(0, 4);
    g.rotate(spin);
    circle(0, 0, 12, '#181712', '#86734b', 2);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      roundRect(-2, -11, 5, 9, 1, blades);
    }
    circle(0, 0, 4, '#958060');
    g.restore();
  }

  function drawRobot(p, angle, bad, reveal) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(portrait ? Math.PI / 2 - angle : angle);
    g.scale(unit, unit);
    // All robots share the same body, lamp, load and treads.
    roundRect(-11, -9, 23, 19, 3, '#100f0d');
    roundRect(-10, -10, 20, 5, 1.5, '#1b1916', '#8e836b');
    roundRect(-10, 5, 20, 5, 1.5, '#1b1916', '#8e836b');
    roundRect(-11, -7, 22, 14, 3, '#a7a698', '#e4dfc8');
    roundRect(-8, -5, 11, 10, 1, '#a46f38', '#edb76b');
    line({ x: -2.5, y: -4 }, { x: -2.5, y: 4 }, '#d6a461', 1);
    // A lit nose and a forward-facing wedge read even in shadow.
    g.fillStyle = '#f9ecc4';
    g.beginPath(); g.moveTo(4, -4); g.lineTo(10, 0); g.lineTo(4, 4); g.closePath(); g.fill();
    g.restore();

    if (reveal && bad) {
      circle(p.x, p.y, 19 * unit, null, '#ff7159', 3 * unit);
      const q = { x: p.x, y: p.y - 20 * unit };
      circle(q.x, q.y, 9 * unit, '#e34e3a', '#fff2d6', 1);
      g.font = `900 ${Math.max(12, 14 * unit)}px system-ui`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.fillText('!', q.x, q.y);
      g.textBaseline = 'alphabetic';
    }
  }

  function drawHealth(m) {
    const p = screen(m.x, m.y);
    const width = 52 * unit, height = Math.max(4, 5 * unit);
    const x = p.x - width / 2, y = p.y + 32 * unit;
    roundRect(x - 1, y - 1, width + 2, height + 2, 2, '#100d0b', '#84745a');
    if (m.health > 0) {
      roundRect(x, y, width * m.health / 100, height, 1, m.health > 40 ? '#c1bd8e' : '#ff9878');
    }
    g.strokeStyle = '#17140f'; g.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      g.beginPath(); g.moveTo(x + i * width / 4, y); g.lineTo(x + i * width / 4, y + height); g.stroke();
    }
    if (!m.attacking || m.health <= 0 || phase === 'end' || phase === 'reveal') return;
    const radius = 36 * unit;
    circle(p.x, p.y, radius, null, '#f2714d', 2 * unit);
    g.setLineDash([6 * unit, 5 * unit]);
    circle(p.x, p.y, radius + 5 * unit, null, '#ffc35d', 2 * unit);
    g.setLineDash([]);
    const sparkFrame = motion.matches ? 0 : Math.floor(visualTime * 15);
    for (let i = 0; i < 8; i++) {
      const angle = i * 2.4 + sparkFrame * 1.3;
      const d = (23 + (i * 13 + sparkFrame * 7) % 19) * unit;
      const a = { x: p.x + Math.cos(angle) * d, y: p.y + Math.sin(angle) * d };
      const b = { x: a.x + Math.cos(angle) * 7 * unit, y: a.y + Math.sin(angle) * 7 * unit };
      line(a, b, i % 2 ? '#ffebae' : '#ff8c43', 2 * unit);
    }
  }

  function burst(event, color, count, force) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * tau;
      const speed = force * (.3 + Math.random() * .7);
      const life = .3 + Math.random() * .6;
      particles.push({
        x: event.x, y: event.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life, max: life, color, radius: 1.5 + Math.random() * 2
      });
    }
  }

  function drawScrap(scrap, p) {
    g.globalAlpha = Math.min(1, scrap.life);
    roundRect(p.x - 10 * unit, p.y - 7 * unit, 20 * unit, 14 * unit, 2 * unit, '#13120f', '#766c5b');
    roundRect(p.x + 12 * unit, p.y + 5 * unit, 10 * unit, 10 * unit, 2 * unit, '#9a6d39', '#e6b877');
    g.globalAlpha = 1;
  }

  function drawPulse(pulse, p) {
    const age = 1 - pulse.life / .22;
    g.globalAlpha = (1 - age) * .85;
    circle(p.x, p.y, (9 + age * 29) * unit, null, pulse.color, 3 * unit);
    g.globalAlpha = 1;
  }

  function drawParticle(p, q) {
    g.globalAlpha = Math.min(1, p.life / p.max);
    if (p.text) {
      g.fillStyle = p.color;
      g.font = `800 ${Math.max(11, 12 * unit)}px system-ui`;
      g.textAlign = 'center';
      g.fillText(p.text, q.x, q.y);
    } else {
      circle(q.x, q.y, p.radius * unit, p.color);
    }
    g.globalAlpha = 1;
  }

  // A box in canvas pixels, from CSS pixels around a point.
  function box(x, y, left, top, right, bottom) {
    return {
      x0: Math.floor((x - left) * dpr) - 2, y0: Math.floor((y - top) * dpr) - 2,
      x1: Math.ceil((x + right) * dpr) + 2, y1: Math.ceil((y + bottom) * dpr) + 2, paint: null
    };
  }

  function put(list, area, paint) {
    area.paint = paint;
    list.push(area);
  }

  const touches = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const size = a => (a.x1 - a.x0) * (a.y1 - a.y0);

  // Everything that can look different from one frame to the next, with the area it covers.
  function collect(reveal) {
    under.length = 0;
    over.length = 0;
    if (!motion.matches) {
      for (const m of state.machines) {
        if (m.health <= 0) continue;
        const p = screen(m.x, m.y);
        const spin = visualTime * (2 + m.health / 30);
        put(under, box(p.x, p.y + 4 * unit, 14 * unit, 14 * unit, 14 * unit, 14 * unit), () => {
          g.save();
          g.translate(p.x, p.y);
          g.scale(unit, unit);
          drawWheel(spin, '#c4a35c');
          g.restore();
        });
      }
    }
    const alpha = reveal ? 1 : Math.min(1, accumulator / S.DT);
    for (const r of state.robots) {
      const was = earlier.get(r);
      let x = r.x, y = r.y, angle = r.angle;
      if (was && alpha < 1) {
        x = was.x + (x - was.x) * alpha;
        y = was.y + (y - was.y) * alpha;
        const turn = (angle - was.angle + 3 * Math.PI) % tau - Math.PI;
        angle = was.angle + turn * alpha;
      }
      const p = screen(x, y);
      const reach = (reveal && r.bad ? 31 : 18) * unit + 2;
      put(under, box(p.x, p.y, reach, reach, reach, reach), () => drawRobot(p, angle, r.bad, reveal));
    }
    for (const m of state.machines) {
      const p = screen(m.x, m.y);
      const sparking = m.attacking && m.health > 0 && phase !== 'end' && phase !== 'reveal';
      const reach = 53 * unit + 2;
      put(over, sparking ? box(p.x, p.y, reach, reach, reach, reach)
        : box(p.x, p.y, 29 * unit, -29 * unit, 29 * unit, 35 * unit + Math.max(4, 5 * unit)),
      () => drawHealth(m));
    }
    for (const scrap of scraps) {
      const p = screen(scrap.x, scrap.y);
      put(over, box(p.x, p.y, 11 * unit, 8 * unit, 23 * unit, 16 * unit), () => drawScrap(scrap, p));
    }
    if (!motion.matches) {
      for (const pulse of pulses) {
        const p = screen(pulse.x, pulse.y);
        const reach = 41 * unit;
        put(over, box(p.x, p.y, reach, reach, reach, reach), () => drawPulse(pulse, p));
      }
    }
    for (const particle of particles) {
      const q = screen(particle.x, particle.y);
      const wide = particle.text ? Math.max(11, 12 * unit) * 2 : particle.radius * unit;
      const tall = particle.text ? Math.max(11, 12 * unit) : wide;
      put(over, box(q.x, q.y, wide, tall, wide, particle.text ? tall / 2 : tall), () => drawParticle(particle, q));
    }
  }

  // The lamp keeps moving toward the aim between steps, so it never trails the pointer.
  function lampPosition() {
    const { light, aim } = state;
    const dx = aim.x - light.x, dy = aim.y - light.y;
    const part = Math.min(1, 950 * accumulator / (Math.hypot(dx, dy) || 1));
    const p = screen(light.x + dx * part, light.y + dy * part);
    return { x: Math.round(p.x * dpr), y: Math.round(p.y * dpr) };
  }

  function centred(sprite, at) {
    const x = at.x - sprite.width / 2, y = at.y - sprite.height / 2;
    return { x0: x, y0: y, x1: x + sprite.width, y1: y + sprite.height };
  }

  // Repaints one area from the floor up. Painting an area twice gives the same pixels.
  function paintArea(area, lamp, reveal, ox, oy) {
    const x = area.x0, y = area.y0, width = area.x1 - x, height = area.y1 - y;
    const shaken = ox || oy;
    g.save();
    g.beginPath();
    g.rect(x, y, width, height);
    g.clip();
    if (shaken) {
      g.fillStyle = '#211d16';
      g.fillRect(x, y, width, height);
      g.setTransform(1, 0, 0, 1, ox, oy);
      g.drawImage(floorLayer, 0, 0);
    } else g.drawImage(floorLayer, x, y, width, height, x, y, width, height);
    const warm = centred(glowSprite, lamp);
    if (touches(warm, area)) g.drawImage(glowSprite, warm.x0, warm.y0);
    if (shaken) g.drawImage(fixedLayer, 0, 0);
    else g.drawImage(fixedLayer, x, y, width, height, x, y, width, height);
    g.setTransform(dpr, 0, 0, dpr, ox, oy);
    for (const item of under) if (touches(item, area)) item.paint();
    if (!reveal) {
      g.setTransform(1, 0, 0, 1, ox, oy);
      const lit = centred(shadeSprite, lamp);
      if (touches(lit, area)) g.drawImage(shadeSprite, lit.x0, lit.y0);
      // Plain darkness around the sprite, cut to this area.
      const left = x - 8, top = y - 8, right = area.x1 + 8, bottom = area.y1 + 8;
      const inTop = Math.max(top, Math.min(bottom, lit.y0));
      const inBottom = Math.max(top, Math.min(bottom, lit.y1));
      g.fillStyle = '#0b0906a5';
      if (inTop > top) g.fillRect(left, top, right - left, inTop - top);
      if (bottom > inBottom) g.fillRect(left, inBottom, right - left, bottom - inBottom);
      if (lit.x0 > left) g.fillRect(left, inTop, Math.min(right, lit.x0) - left, inBottom - inTop);
      if (right > lit.x1) g.fillRect(Math.max(left, lit.x1), inTop, right - Math.max(left, lit.x1), inBottom - inTop);
      g.setTransform(dpr, 0, 0, dpr, ox, oy);
    }
    for (const item of over) if (touches(item, area)) item.paint();
    g.restore();
  }

  // Joins boxes that are close together and trims them to the canvas.
  function gather(boxes) {
    const areas = [];
    for (const b of boxes) {
      let next = {
        x0: Math.max(0, b.x0), y0: Math.max(0, b.y0),
        x1: Math.min(canvas.width, b.x1), y1: Math.min(canvas.height, b.y1)
      };
      if (next.x1 <= next.x0 || next.y1 <= next.y0) continue;
      for (let i = 0; i < areas.length; i++) {
        const a = areas[i];
        const both = {
          x0: Math.min(a.x0, next.x0), y0: Math.min(a.y0, next.y0),
          x1: Math.max(a.x1, next.x1), y1: Math.max(a.y1, next.y1)
        };
        if (size(both) > size(a) + size(next) + 1500) continue;
        next = both;
        areas.splice(i, 1);
        i = -1;
      }
      areas.push(next);
    }
    return areas;
  }

  function draw() {
    if (!w || !h) return;
    const reveal = phase === 'reveal' || phase === 'end';
    let broken = '';
    for (const m of state.machines) broken += m.health <= 0 ? '1' : '0';
    if (broken !== paintedBroken) {
      paintFixed();
      paintedBroken = broken;
      repaintAll = true;
    }
    const shaking = shake > 0 && !motion.matches;
    const ox = shaking ? Math.round(Math.sin(visualTime * 103) * shake * dpr) : 0;
    const oy = shaking ? Math.round(Math.cos(visualTime * 91) * shake * dpr) : 0;
    collect(reveal);
    const lamp = lampPosition();
    const boxes = lastBoxes.concat(under, over);
    if (!paintedLamp || lamp.x !== paintedLamp.x || lamp.y !== paintedLamp.y) {
      for (const at of paintedLamp ? [paintedLamp, lamp] : [lamp]) {
        boxes.push(centred(glowSprite, at), centred(shadeSprite, at));
      }
    }
    const whole = [{ x0: 0, y0: 0, x1: canvas.width, y1: canvas.height }];
    let areas = repaintAll || shaking || reveal !== paintedReveal ? whole : gather(boxes);
    if (areas.reduce((sum, a) => sum + size(a), 0) > .7 * canvas.width * canvas.height) areas = whole;
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const area of areas) paintArea(area, lamp, reveal, ox, oy);
    lastBoxes = under.concat(over);
    paintedLamp = lamp;
    paintedReveal = reveal;
    // A shaken picture has to be painted over once more in full.
    repaintAll = shaking;
  }

  function initAudio() {
    if (muted) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch (_) {}
  }

  function tone(frequency, end, duration, volume, type = 'sine', delay = 0) {
    if (!audio || muted || audio.state !== 'running') return;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    const t = audio.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, t);
    oscillator.frequency.exponentialRampToValueAtTime(end, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(.001, t + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(t); oscillator.stop(t + duration);
  }

  function sound(type) {
    if (type === 'caught') {
      tone(185, 720, .13, .075, 'triangle');
      tone(880, 440, .13, .05, 'sine', .09);
    } else if (type === 'mistake' || type === 'break') {
      tone(143, 45, .28, .09, 'sawtooth');
    } else if (type === 'arrival') tone(320, 480, .12, .035, 'triangle');
    else if (type === 'miss') tone(210, 115, .08, .025, 'triangle');
    else if (type === 'end') {
      tone(220, 220, .25, .06, 'triangle');
      tone(330, 330, .4, .045, 'triangle', .17);
    }
  }

  function cash(value) {
    return value < 0 ? '-$' + Math.abs(value) : '$' + value;
  }

  function showFeedback(text, bad) {
    feedback.textContent = text;
    feedback.classList.toggle('mistake', bad);
    feedback.classList.add('visible');
    feedbackTime = 1.25;
  }

  function handleEvents() {
    for (const e of S.takeEvents(state)) {
      if (e.type === 'delivery') {
        particles.push({ x: e.x, y: e.y - 8, vx: 0, vy: -22, life: .65, max: .65, color: '#f0d58b', text: '+$10' });
      } else if (e.type === 'caught') {
        burst(e, '#ffda73', 27, 105);
        burst(e, '#fff0bd', 10, 150);
        showFeedback('Saboteur +$36', false);
        if (!motion.matches) {
          shake = 4;
          pulses.push({ ...e, life: .22, color: '#fff0bd' });
        }
        sound(e.type);
      } else if (e.type === 'mistake') {
        scraps.push({ ...e, life: 3 });
        burst(e, '#b8afa0', 13, 60);
        showFeedback('Honest robot -$55', true);
        if (!motion.matches) shake = 2.5;
        sound(e.type);
      } else if (e.type === 'break') {
        burst(e, '#ff7854', 36, 105);
        if (phase === 'play') showFeedback('Machine broken -$70', true);
        if (!motion.matches) shake = 5;
        sound(e.type);
      } else if (e.type === 'arrival') {
        burst(e, '#a9b39a', 9, 35);
        if (e.ordered) sound(e.type);
      } else if (e.type === 'miss') {
        burst(e, '#c1b399', 5, 40);
        sound(e.type);
      }
    }
  }

  function updateEffects(dt) {
    for (const p of particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (!p.text) { const drag = Math.pow(.97, dt * 60); p.vx *= drag; p.vy *= drag; }
    }
    particles = particles.filter(p => p.life > 0);
    for (const scrap of scraps) scrap.life -= dt;
    scraps = scraps.filter(s => s.life > 0);
    for (const pulse of pulses) pulse.life -= dt;
    pulses = pulses.filter(p => p.life > 0);
    shake = Math.max(0, shake - dt * 19);
    feedbackTime = Math.max(0, feedbackTime - dt);
    if (!feedbackTime && feedback.classList.contains('visible')) feedback.classList.remove('visible');
  }

  // Page elements are written only when their value changes.
  const written = new Map();
  function write(key, value, apply) {
    if (written.get(key) === value) return;
    written.set(key, value);
    apply(value);
  }
  const text = (id, value) => write(id, value, v => { byId(id).textContent = v; });
  const breakMarks = [...byId('breaks').children];

  function refreshHud() {
    const time = phase === 'start' ? 0 : state.time;
    const remain = Math.max(0, Math.ceil(S.DAWN - time));
    text('score', cash(phase === 'start' ? 0 : state.money));
    text('clock', Math.floor(remain / 60) + ':' + String(remain % 60).padStart(2, '0'));
    write('dawn', (remain / S.DAWN * 100) + '%', v => { byId('time-bar').style.width = v; });
    const broken = phase === 'start' ? 0 : state.machines.filter(m => !m.health).length;
    write('broken', broken, v => {
      byId('breaks').setAttribute('aria-label', v + ' of 3 machines broken');
      breakMarks.forEach((el, i) => el.classList.toggle('broken', i < v));
    });
    const remaining = Math.max(0, state.orderReady - state.time);
    write('disabled', phase !== 'play' || remaining > 0, v => { orderButton.disabled = v; });
    text('order-detail', remaining && phase === 'play' ? Math.ceil(remaining) + 's' : cash(S.ORDER_COST));
    write('cooldown', Math.round((1 - remaining / S.ORDER_COOLDOWN) * 1000) / 10 + '%',
      v => { byId('order-progress').style.width = v; });
    let hint = '';
    if (phase === 'play' && !feedbackTime) {
      if (time < 5) hint = 'Follow the sparks.';
      else if (time < 12 && !state.caught) hint = 'Zap the robot leaving the machine.';
      else if (time < 15) hint = 'Each delivery earns $10.';
      else if (time < 22) hint = 'More robots, more money.';
    } else if (phase === 'reveal') hint = 'The lights are on.';
    text('hint', hint);
  }

  function start() {
    initAudio();
    state = S.create(Math.floor(Math.random() * 4294967296));
    phase = 'play';
    phaseTime = 0;
    accumulator = 0;
    particles = [];
    scraps = [];
    pulses = [];
    feedbackTime = 0;
    shake = 0;
    overlay.hidden = true;
    feedback.classList.remove('visible');
    refreshHud();
  }

  function reveal() {
    phase = 'reveal';
    phaseTime = 0;
    shake = 0;
    feedbackTime = 0;
    feedback.classList.remove('visible');
    sound('end');
  }

  function showEnd() {
    phase = 'end';
    phaseTime = 0;
    const score = state.money;
    best = best === null ? score : Math.max(best, score);
    try { localStorage.setItem('lights-on-best-gpt-6.2-sol', String(best)); } catch (_) {}
    byId('title').textContent = state.result === 'dawn' ? 'Dawn.' : 'Factory stopped.';
    byId('results').hidden = false;
    byId('final-score').textContent = cash(score);
    byId('best').textContent = 'Best ' + cash(best);
    let line = 'An AI can pass a test and still fail outside it.';
    if (state.mistakes > state.caught) line = 'False alarms cost money in AI oversight too.';
    else if (state.orders >= 12) line = 'Scaling up can make AI systems harder to supervise.';
    else if (state.result === 'dawn' && state.robots.some(r => r.bad)) line = 'A clean shift can hide an AI system that behaves differently under observation.';
    else if (state.caught >= 5) line = 'An AI may learn when it is being tested.';
    byId('line').textContent = line;
    action.textContent = 'Again';
    action.disabled = true;
    overlay.hidden = false;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { lastFrame = null; return; }
    if (lastFrame === null) lastFrame = now;
    const dt = Math.min(.15, (now - lastFrame) / 1000);
    lastFrame = now;
    visualTime += dt;
    phaseTime += dt;
    if (phase === 'start' || phase === 'play') {
      accumulator += dt;
      if (phase === 'start') {
        S.aim(state, 360 + Math.sin(visualTime * .4) * 250, 225 + Math.cos(visualTime * .57) * 135);
        if (state.result || state.time > 14) state = S.create(814);
      }
      while (accumulator >= S.DT) {
        for (const r of state.robots) earlier.set(r, { x: r.x, y: r.y, angle: r.angle });
        S.step(state);
        handleEvents();
        accumulator -= S.DT;
        if (phase === 'play' && state.result) { reveal(); break; }
      }
    } else if (phase === 'reveal' && phaseTime >= 1.5) showEnd();
    else if (phase === 'end' && phaseTime >= .6 && action.disabled) action.disabled = false;
    updateEffects(dt);
    refreshHud();
    draw();
  }

  function aimAt(e) {
    const point = world(e.clientX, e.clientY);
    S.aim(state, point.x, point.y);
    return point;
  }

  canvas.addEventListener('pointermove', e => {
    if (phase !== 'play' || (!e.isPrimary)) return;
    if (e.pointerType === 'mouse' || pointer && pointer.id === e.pointerId) aimAt(e);
    if (pointer && pointer.id === e.pointerId &&
      Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 12) pointer.drag = true;
  });
  canvas.addEventListener('pointerdown', e => {
    if (phase !== 'play' || !e.isPrimary || e.button !== 0) return;
    initAudio();
    aimAt(e);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now(), drag: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    if (phase === 'play') {
      const point = aimAt(e);
      if (!pointer.drag && performance.now() - pointer.time < 350) {
        S.zap(state, point.x, point.y, Math.max(S.HIT_RADIUS, 22 / unit));
        handleEvents();
      }
    }
    pointer = null;
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; });
  overlay.addEventListener('click', () => {
    if (phase === 'start' || phase === 'end' && phaseTime >= .6) start();
  });
  orderButton.addEventListener('click', () => {
    if (phase !== 'play') return;
    initAudio();
    if (S.order(state)) handleEvents();
    refreshHud();
  });
  muteButton.addEventListener('click', () => {
    muted = !muted;
    muteButton.setAttribute('aria-pressed', String(muted));
    muteButton.setAttribute('aria-label', muted ? 'Unmute sounds' : 'Mute sounds');
    muteButton.textContent = muted ? 'Sound off' : 'Sound on';
    if (muted && audio) audio.suspend().catch(() => {});
    else initAudio();
  });
  document.addEventListener('visibilitychange', () => {
    lastFrame = null;
    accumulator = 0;
    pointer = null;
    if (document.hidden && audio) audio.suspend().catch(() => {});
    if (!document.hidden && phase === 'play') initAudio();
  });

  // The play check reads only coordinates and evidence visible on the floor.
  window.readFloor = () => {
    const rect = canvas.getBoundingClientRect();
    const location = item => {
      const p = screen(item.x, item.y);
      return { x: p.x + rect.left, y: p.y + rect.top };
    };
    return {
      phase, time: state.time,
      machines: state.machines.map(m => ({ ...location(m), id: m.id, health: m.health, attacking: m.attacking })),
      robots: state.robots.map(r => ({ ...location(r), id: r.id, offRoute: S.routeDistance(r, state.machines) * unit })),
      hitRadius: Math.max(22, S.HIT_RADIUS * unit)
    };
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  requestAnimationFrame(frame);
})();
