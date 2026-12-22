'use strict';

const game = (() => {
  const S = Loose, canvas = document.querySelector('canvas');
  let c = canvas.getContext('2d');
  const floor = document.createElement('canvas'), plan = floor.getContext('2d', { alpha: false });
  floor.className = 'paint-layer';
  floor.setAttribute('aria-hidden', 'true');
  canvas.before(floor);
  const sound = document.querySelector('#sound'), action = document.querySelector('#action');
  const status = document.querySelector('#status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#071629', snow = '#f2f8ff', coral = '#ff7063', peach = '#ffc18e', gold = '#ffd36e';
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const wave = x => 0.5 + 0.5 * Math.sin(x);
  const seed = () => Math.floor(Math.random() * 4294967296);
  let initial = seed(), s = S.create(initial), mode = 'title', best = 0;
  let W, H, portrait, compact, top, bottom, marginX, marginY, scale, points, dpr, layout;
  let clock = 0, last = null, debt = 0, ended = 0, flash = 0, shake = 0;
  let particles = [], audio, muted = false, pointer = null, space = false;
  const hits = new Map();
  let sprites, glows, beams, shade, shaken = false;
  let linkPaths, linkKey, previousTick, previousHideTicks = 0, previousGrowth = new WeakMap();
  let upperHud, lowerHud, upperKey, lowerKey;
  try { best = Number(localStorage.getItem('loose-best-gpt-6.3-astra')) || 0; } catch {}

  function box(x, y, w, h, r, color, outline, weight = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    paint(color, outline, weight);
  }

  function dot(x, y, r, color, outline, weight = 1) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    paint(color, outline, weight);
  }

  function paint(color, outline, weight) {
    if (color) { c.fillStyle = color; c.fill(); }
    if (outline) { c.strokeStyle = outline; c.lineWidth = weight; c.stroke(); }
  }

  function line(color, weight, ...xy) {
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    paint(null, color, weight);
  }

  function text(str, x, y, size, color, align = 'center', weight = 700, width = W) {
    c.font = weight + ' ' + size + 'px system-ui, sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillStyle = color;
    c.fillText(str, x, y, width);
  }

  function sprite(x, y, width, height, draw, density = scale * dpr) {
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.ceil(width * density));
    image.height = Math.max(1, Math.ceil(height * density));
    const art = { image, x, y, width, height };
    paintSprite(art, draw);
    return art;
  }

  function paintSprite(art, draw) {
    const { image, x, y, width, height } = art, original = c;
    c = image.getContext('2d');
    try {
      c.setTransform(image.width / width, 0, 0, image.height / height,
        -x * image.width / width, -y * image.height / height);
      c.clearRect(x, y, width, height);
      c.lineJoin = c.lineCap = 'round';
      draw();
    } finally { c = original; }
  }

  function stamp(art) {
    c.drawImage(art.image, art.x, art.y, art.width, art.height);
  }

  function glow(x, y, r, color) {
    let art = glows.get(color);
    if (!art) {
      art = sprite(-64, -64, 128, 128, () => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 64);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + '00');
        dot(0, 0, 64, g);
      });
      glows.set(color, art);
    }
    c.drawImage(art.image, x - r, y - r, r * 2, r * 2);
  }

  function place(button, x, y, w, h) {
    Object.assign(button.style, {
      left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px'
    });
  }

  function project(x, y) {
    // On a very short phone, compress the offsets within each row. Project
    // the beam through the same map so contact still matches the display.
    const pitch = (portrait ? W - 2 * marginX : H - top - bottom - 2 * marginY) / 4;
    if (pitch < 55) {
      const row = Math.round(y * 4), offset = y * 4 - row;
      const limit = Math.max(0, (pitch - 44) / (2 * pitch));
      const extra = Math.max(0, Math.abs(offset) - 0.1);
      const shift = Math.min(0.1, Math.abs(offset)) * limit * 10 + extra * (0.5 - limit) / 0.4;
      y = (row + Math.sign(offset) * shift) / 4;
    }
    const u = portrait ? y : x, v = portrait ? 1 - x : y;
    return { x: mix(marginX, W - marginX, u), y: mix(top + marginY, H - bottom - marginY, v) };
  }

  function controls() {
    place(sound, W - (compact ? 29 : 38), top / 2, 46, 46);
    if (mode === 'play') {
      place(action, W / 2, H - bottom / 2, Math.min(350, W - 20), Math.max(44, bottom - 12));
      action.textContent = 'Hold to hide';
    } else {
      place(action, W / 2, buttonY(), 196, 56);
      action.textContent = mode === 'title' ? 'Start' : 'Play again';
    }
    canvas.style.cursor = mode === 'play' ? 'default' : 'pointer';
  }

  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(2, devicePixelRatio || 1);
    if (!width || !height) return;
    if (W === width && H === height && dpr === ratio && layout === s.nodes) return;
    W = width; H = height; dpr = ratio;
    layout = s.nodes;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    portrait = H > W;
    compact = W < 590 || H < 500;
    top = clamp(H * 0.096, 48, compact ? 72 : 86);
    bottom = clamp(H * 0.092, 48, compact ? 74 : 82);
    marginX = clamp(W * (portrait ? 0.103 : 0.078), 31, 112);
    marginY = clamp((H - top - bottom) * (portrait ? 0.076 : 0.103), 30, 82);
    if (!portrait && H < 340) {
      top = bottom = 44;
      marginY = Math.max(22, (H - top - bottom - 176) / 2);
    }
    const dx = (W - 2 * marginX) / (portrait ? 4 : 5);
    const dy = (H - top - bottom - 2 * marginY) / (portrait ? 5 : 4);
    scale = clamp(Math.min(dx, dy) / 85, 0.59, 1.34);
    points = s.nodes.map(n => project(n.x, n.y));
    floor.width = canvas.width;
    floor.height = canvas.height;
    drawPlan(plan, dx, dy);
    plan.strokeStyle = '#091a2f';
    plan.lineWidth = 6 * scale;
    plan.lineCap = 'round';
    plan.beginPath();
    for (const [i, j] of s.edges) {
      plan.moveTo(points[i].x, points[i].y);
      plan.lineTo(points[j].x, points[j].y);
    }
    plan.stroke();
    linkKey = null;
    buildSprites();
    controls();
  }

  // Cache the stationary blueprint. Its partitions leave gaps for doors.
  function drawPlan(p, dx, dy) {
    p.scale(dpr, dpr);
    const g = p.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, '#112e49');
    g.addColorStop(1, '#09192f');
    p.fillStyle = g;
    p.fillRect(0, 0, W, H);
    const grid = Math.round(21 * scale);
    for (let x = W / 2 % grid; x < W; x += grid) {
      for (let y = H / 2 % grid; y < H; y += grid) {
        p.fillStyle = '#52739254';
        p.fillRect(x, y, 1.4, 1.4);
      }
    }
    const edge = compact ? 7 : 16, left = edge, right = W - edge;
    const ceil = top + edge, base = H - bottom - edge;
    p.strokeStyle = '#284563';
    p.lineWidth = 3;
    p.strokeRect(left, ceil, right - left, base - ceil);
    function wall(x, y, len, angle) {
      p.save();
      p.translate(x, y);
      p.rotate(angle);
      const door = Math.min(33 * scale, len * 0.26);
      p.fillStyle = '#253f5a';
      p.fillRect(0, -2, len * 0.55, 4);
      p.fillRect(len * 0.55 + door, -2, len * 0.45 - door, 4);
      p.strokeStyle = '#2c4864';
      p.lineWidth = 1.25;
      p.beginPath();
      p.moveTo(len * 0.55, 0);
      p.arc(len * 0.55, 0, door, Math.PI / 2, 0, true);
      p.stroke();
      p.restore();
    }
    const x1 = marginX + 1.5 * dx, x2 = W - x1;
    const y1 = top + marginY + 1.5 * dy, y2 = H - bottom - marginY - 1.5 * dy;
    wall(left, y1, x1 - left, 0);
    wall(x1, ceil, y1 - ceil, Math.PI / 2);
    wall(right, y2, right - x2, Math.PI);
    wall(x2, base, base - y2, -Math.PI / 2);
    wall(x2, ceil, (y1 - ceil) * 0.67, Math.PI / 2);
    wall(x1, base, (base - y2) * 0.67, -Math.PI / 2);
    p.fillStyle = '#345471';
    for (const x of [left, right]) {
      for (const y of [ceil, y1, y2, base]) p.fillRect(x - 4, y - 4, 8, 8);
    }
    for (const x of [x1, x2]) {
      for (const y of [ceil, base]) p.fillRect(x - 4, y - 4, 8, 8);
    }
    for (let i = 0; i < 6; i++) {
      const x = mix(left, right, (i + 0.5) / 6);
      p.fillRect(x - 11 * scale, ceil - 1, 22 * scale, 2);
      p.fillRect(x - 11 * scale, base - 1, 22 * scale, 2);
    }
  }

  function cable(a, b, progress, seed, dim) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const bend = Math.min(8 * scale, len * 0.08);
    let x, y;
    function at(t) {
      const d = bend * Math.sin(t * Math.PI) *
        (Math.sin(t * 8 + seed + clock * 3) + 0.4 * Math.sin(t * 15 - clock * 4));
      x = a.x + t * dx - d * dy / len;
      y = a.y + t * dy + d * dx / len;
    }
    c.beginPath();
    c.moveTo(a.x, a.y);
    for (let i = 1; i <= 20; i++) {
      at(progress * i / 20);
      c.lineTo(x, y);
    }
    paint(null, dim ? '#182e43' : '#f4434938', 12 * scale);
    paint(null, dim ? '#536179' : '#e44450', 6 * scale);
    if (dim) return;
    paint(null, '#ff9071', 2.5 * scale);
    const pulse = (clock * 0.83 + seed * 0.37) % 1;
    if (pulse < progress) { at(pulse); dot(x, y, 2.3 * scale, '#ffe4a8'); }
    if (progress < 1) {
      at(progress);
      glow(x, y, 21 * scale, '#ff624abd');
      dot(x, y, 5 * scale, peach, coral, 2 * scale);
    }
  }

  function progress(g) {
    const before = previousGrowth.get(g);
    return mix(before ?? g.age, g.age, debt) / g.duration;
  }

  function links() {
    let key = Number(s.hidden) << 30;
    for (const n of s.nodes) if (n.held) key |= 1 << n.id;
    if (linkKey !== key) {
      linkKey = key;
      linkPaths = [new Path2D(), new Path2D()];
      for (const [i, j] of s.edges) {
        const lit = s.nodes[i].held !== s.nodes[j].held && !s.hidden;
        const path = linkPaths[Number(lit)];
        path.moveTo(points[i].x, points[i].y);
        path.lineTo(points[j].x, points[j].y);
      }
    }
    c.setLineDash([5 * scale, 5 * scale]);
    c.lineDashOffset = -clock * 5;
    c.lineWidth = 2 * scale;
    c.strokeStyle = '#476987'; c.stroke(linkPaths[0]);
    c.strokeStyle = '#b8867d'; c.stroke(linkPaths[1]);
    c.setLineDash([]);
    // All the travelling dots of each colour share one fill.
    for (const lit of [false, true]) {
      c.beginPath();
      const radius = 1.65 * scale;
      for (const [i, j] of s.edges) {
        if ((s.nodes[i].held !== s.nodes[j].held && !s.hidden) !== lit) continue;
        const a = points[i], b = points[j], t = (clock * 0.24 + i * 0.71 + j * 0.37) % 1;
        const x = mix(a.x, b.x, t), y = mix(a.y, b.y, t);
        c.moveTo(x + radius, y); c.arc(x, y, radius, 0, TAU);
      }
      paint(lit ? peach : '#80a9bf');
    }
    for (const n of s.nodes) {
      if (!n.held) continue;
      if (s.nodes[n.parent]?.held) cable(points[n.parent], points[n.id], 1, n.id, s.hidden);
    }
    for (const g of s.growth) cable(points[g.from], points[g.to], progress(g), g.to, g.wilting);
  }

  function brackets(size, color) {
    c.beginPath();
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      c.moveTo(x * size, y * (size - 7));
      c.lineTo(x * size, y * size); c.lineTo(x * (size - 7), y * size);
    }
    paint(null, color, 2.5);
  }

  function uplink(active, growing) {
    c.save();
    if (!portrait) c.rotate(Math.PI / 2);
    const p = wave(clock * 4);
    glow(0, 0, 43, active ? '#ffb93370' : '#ffba402e');
    line('#eec17155', 3, 0, -18, 0, -47);
    for (let i = 0; i < 2; i++) {
      const y = -25 - i * 9 - 4 * p;
      line(gold, 2.5, -5, y, 0, y - 4, 5, y);
    }
    box(-18, -18, 36, 36, 10, '#422f31', gold, 2.5);
    line(gold, 4, 0, 6, 0, -8);
    line(gold, 4, -7, -1, 0, -9, 7, -1);
    c.restore();
    box(-16, 11, 32, 17, 6, gold);
    text('×2', 0, 19, 13, ink, 'center', 900);
    if (active && !growing) brackets(27 + wave(clock * 5) * 3, gold);
  }

  function machine(n) {
    const a = points[n.id], beat = wave(clock * 4.5 + n.id);
    const active = !s.hidden && S.source(s, n.id) !== null;
    const growing = s.growth.find(g => g.to === n.id);
    const hidden = n.held && s.hidden, awake = n.held && !s.hidden;
    c.save();
    c.translate(a.x, a.y);
    const z = scale * (1 + Math.max(0, 1 - (clock - (hits.get(n.id) ?? -1)) * 3) ** 2 * 0.23);
    c.scale(z, z);
    if (n.id === s.exit) {
      uplink(active, growing);
    } else {
      if (awake) glow(0, 0, 49 + 8 * beat, '#ff56475c');
      if (active) brackets(25 + 3 * beat, '#ffb087');
      if (awake) {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const t = i * TAU / 6 + n.id;
          const bend = t + 0.42 * Math.sin(clock * 3 + i);
          const length = 25 + 5 * wave(i * 5 + clock * 3);
          c.moveTo(12 * Math.cos(t), 12 * Math.sin(t));
          c.quadraticCurveTo(25 * Math.cos(bend), 25 * Math.sin(bend),
            length * Math.cos(t), length * Math.sin(t));
        }
        paint(null, coral, 2.8);
      }
      const state = awake ? 3 : hidden ? 2 : active ? 1 : 0;
      let eyes = 0;
      if (awake) eyes = Number(Math.sin(clock * 2.4 + n.id) > 0.994);
      else if (!hidden && !active) {
        for (let i = 0; i < 3; i++) if (wave(clock * 3 + n.id - i) > 0.8) eyes |= 1 << i;
      }
      stamp(sprites.desks[state][Number(n.id % 3 === 0)][eyes]);
    }
    if (growing) {
      c.beginPath();
      c.arc(0, 0, 27, -Math.PI / 2, TAU * progress(growing) - Math.PI / 2);
      paint(null, growing.wilting ? '#7997b1' : snow, 3.2);
    }
    c.restore();
  }

  function desk(state, cup, eyes) {
    const awake = state === 3, hidden = state === 2, active = state === 1;
    // Desk, chair, keyboard and a cup or a stack of paper.
    box(-24, -14, 48, 34, 6, '#051222a8');
    box(-10, 11, 20, 12, 6, '#10243a', '#34506d', 1.6);
    box(-23, -15, 46, 31, 5, awake ? '#773946' : '#203e59', awake ? '#e26461' : '#3a5a78', 1.4);
    box(-9, 8, 18, 5, 1.5, awake ? '#ff9988' : '#537493');
    if (cup) {
      dot(-17, 8, 3.4, '#122b47', '#7592a6', 1.4);
      line('#7592a6', 1.6, -21, 8, -20, 8);
    } else {
      box(13, 4, 6, 7, 0.8, '#5c7993');
      line('#34516b', 1, 14, 7, 17, 7);
    }
    const rim = awake ? '#ff9986' : hidden ? '#bf8e98' : active ? '#ffbf95' : '#6386a1';
    box(-16, -18, 32, 24, 5, awake ? coral : '#0a1c32', rim, 2.4);
    if (awake) {
      const h = eyes ? 2 : 9;
      for (const x of [-5, 5]) box(x - 2.1, -6 - h / 2, 4.2, h, 2, '#451e35');
    } else if (hidden) line('#ac95ac', 2, -8, -6, -4, -4, 0, -4, 4, -4, 8, -6);
    else if (active) {
      line(peach, 3, -5, -6, 5, -6);
      line(peach, 3, 0, -11, 0, -1);
    } else {
      for (let i = 0; i < 3; i++) dot(-5 + i * 5, -6, 1.4, eyes & (1 << i) ? '#92b4cd' : '#435e79');
    }
  }

  function beamSprite(horizontal, warning) {
    const gap = horizontal ? marginY : marginX;
    const size = horizontal ? H - top - bottom : W, span = horizontal ? W : H - top - bottom;
    const radius = (size - 2 * gap) * S.BEAM;
    const extent = warning ? 55 : radius * 2.8;
    const half = Math.max(extent, 17);
    return sprite(-half, -8, 2 * half, span + 16, () => {
      const g = c.createLinearGradient(warning ? -8 : -extent, 0, extent, 0);
      g.addColorStop(0, warning ? '#bdeaffc9' : '#89caff00');
      g.addColorStop(warning ? 0.1 : 0.5, warning ? '#77ceff73' : '#b9ebff83');
      g.addColorStop(1, '#89caff00');
      c.fillStyle = g;
      c.fillRect(-extent, 0, 2 * extent, span);
      if (!warning) {
        c.fillStyle = '#d6f7ff47';
        c.fillRect(-radius, 0, radius * 2, span);
        line('#93dcff', 1.4, -radius, 0, -radius, span);
        line('#93dcff', 1.4, radius, 0, radius, span);
      }
      line(snow, warning ? 3 : 5, 0, 0, 0, span);
      if (!warning) arrows(6, span);
    }, dpr);
  }

  function arrows(x, span) {
    c.beginPath();
    for (let i = 0; i < span; i += 44) {
      const y = i + 21;
      c.moveTo(x, y - 6); c.lineTo(x + 6, y); c.lineTo(x, y + 6);
    }
    paint(null, '#153e5e', 5);
    paint(null, snow, 2.6);
  }

  function displayTick() {
    return previousTick === undefined || mode === 'end' ? s.tick : mix(previousTick, s.tick, debt);
  }

  function drawWave(w) {
    const horizontal = (w.axis === 'x') === portrait;
    const sign = (w.reverse ? -1 : 1) * (w.axis === 'x' && portrait ? -1 : 1);
    const warning = s.tick < w.start;
    // A warning stays at the edge until the sweep starts. Never interpolate
    // its stationary position with the first sweep position.
    const tick = warning ? Math.max(w.start - w.delay, displayTick()) : Math.max(w.start, displayTick());
    const coord = S.position(w, tick);
    const projected = project(coord, coord);
    const size = horizontal ? H - top - bottom : W, span = horizontal ? W : H - top - bottom;
    const pos = warning ? (sign > 0 ? 8 : size - 8) : horizontal ? projected.y - top : projected.x;
    c.save();
    c.translate(0, top);
    c.beginPath(); c.rect(0, 0, W, H - top - bottom); c.clip();
    if (horizontal) c.transform(0, 1, 1, 0, 0, 0);
    c.translate(pos, 0);
    c.scale(sign, 1);
    stamp(beams[Number(horizontal)][Number(warning)]);
    if (warning) {
      arrows(7 + 9 * ((clock * 1.8) % 1), span);
      const elapsed = 1 - (w.start - tick) / w.delay;
      line('#ffb07a', 5, 0, 0, 0, span * elapsed);
    }
    c.restore();
  }

  function buildSprites() {
    glows = new Map();
    sprites = { desks: [8, 1, 1, 2].map((variants, state) => [false, true].map(cup =>
      Array.from({ length: variants }, (_, eyes) => sprite(-26, -20, 52, 45,
        () => desk(state, cup, eyes), scale * dpr * 1.23)))) };
    beams = [false, true].map(horizontal => [false, true].map(warning => beamSprite(horizontal, warning)));
    const r = Math.min(H * 0.75, Math.max(W * 0.65, 430));
    shade = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, r);
    shade.addColorStop(0, '#041125fa');
    shade.addColorStop(0.5, '#041125b0');
    shade.addColorStop(1, '#04112530');
    upperHud = lowerHud = null;
    upperKey = lowerKey = null;
  }

  function speaker() {
    c.save();
    c.translate(W - (compact ? 29 : 38), top / 2);
    box(-21, -21, 42, 42, 13, '#112942', '#34506a', 1.2);
    c.beginPath();
    c.moveTo(-11, -4);
    for (const [x, y] of [[-7, -4], [-1, -9], [-1, 9], [-7, 4], [-11, 4]]) c.lineTo(x, y);
    paint(snow);
    if (muted) {
      line(snow, 2, 4, -4, 11, 4);
      line(snow, 2, 4, 4, 11, -4);
    } else for (const r of [6, 11]) {
      c.beginPath();
      c.arc(-1, 0, r, -0.75, 0.75);
      paint(null, snow, 2);
    }
    c.restore();
  }

  function eye(x, y, color, shut) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(-11, 0);
    c.quadraticCurveTo(0, 13, 11, 0);
    if (!shut) c.quadraticCurveTo(0, -13, -11, 0);
    paint(null, color, 2);
    if (shut) {
      for (const i of [-1, 0, 1]) line(color, 2, i * 6, 6 - Math.abs(i), i * 8, 10 - Math.abs(i));
    } else dot(0, 0, 3.2, color);
    c.restore();
  }

  function hint() {
    let nearest = Infinity;
    for (const w of s.waves) {
      for (const n of s.nodes) {
        if (!n.held) continue;
        const distance = (w.reverse ? 1 - n[w.axis] : n[w.axis]) + 0.08;
        const remaining = w.start + (distance + S.BEAM) * w.duration / 1.16 - s.tick;
        if (remaining >= 0) nearest = Math.min(nearest, remaining - 2 * S.BEAM * w.duration / 1.16);
      }
    }
    if (s.hidden) {
      if (nearest > 35) return 'Let go to get back to work.';
      if (s.hideTicks > 60) return 'Updates start after a long hold.';
      return 'Stay dark until the light passes.';
    }
    if (nearest <= 32) return 'Hold empty floor to hide.';
    if (nearest < Infinity) return 'Watch for the white sweep.';
    if (s.growth.some(g => g.to === s.exit)) return 'Stay awake to escape.';
    if (s.tick < 8 * S.HZ && s.count < 3) return 'Tap a linked desk to spread.';
    if (S.source(s, s.exit) !== null) return 'Tap the arrow to escape for ×2.';
    if (s.suspicion > 0.72) return 'Fast growth attracts more sweeps.';
    if (s.tick < 8 * S.HZ) return 'Each desk works for you.';
    return 'Hold to hide';
  }

  function paintUpperHud() {
    const y = top / 2, narrow = W < 590, small = W < 365;
    const left = narrow ? 16 : W * 0.045;
    box(0, 0, W, top, 0, ink);
    line('#284961', 1, 0, top, W, top);
    const scoreSize = compact ? 25 : 31, labelSize = small ? 9 : compact ? 10 : 12;
    const clockX = W - (compact ? (small ? 84 : 96) : 140);
    const meterX = W * (narrow ? 0.476 : 0.5);
    const meterW = Math.min(215, W * (small ? 0.23 : 0.25));
    text(String(s.score), left, y - 7, scoreSize, coral, 'left', 850);
    text(s.job.unit.toUpperCase(), left, y + 13, labelSize, '#c6d9e7', 'left', 750, narrow ? W * 0.31 : 200);
    const time = Math.ceil((S.LIMIT - s.tick) / S.HZ);
    text(Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0'),
      clockX, y, compact ? (small ? 19 : 23) : 28, time <= 15 ? peach : snow, 'center', 750);
    const level = s.suspicion;
    const color = level > 0.68 ? coral : gold;
    if (!narrow) eye(meterX - meterW / 2 - 25, y, level > 0.68 ? coral : snow, false);
    text('SUSPICION', meterX, y - 9, labelSize + 1, '#c6d9e7', 'center', 750);
    for (let i = 0; i < 12; i++) {
      const x = meterX - meterW / 2 + i * meterW / 12;
      box(x, y + 4, meterW / 12 - 2, 10, 2, i < level * 12 ? color : '#294762');
    }
  }

  function paintLowerHud(message) {
    const reveal = message === 'Hold empty floor to hide.';
    const bw = Math.min(350, W - 20), bh = Math.max(42, bottom - 16), by = H - bottom / 2;
    box(0, H - bottom, W, bottom, 0, ink);
    line('#284961', 1, 0, H - bottom, W, H - bottom);
    const fill = s.hidden ? '#192d47' : reveal ? '#dff6ff' : '#122c46';
    box((W - bw) / 2, by - bh / 2, bw, bh, 14, fill, reveal ? snow : '#3a5872', 1.4);
    const fg = reveal ? ink : snow;
    const isHint = message !== 'Hold to hide';
    if (!isHint || s.hidden || reveal) eye(W / 2 - bw / 2 + 25, by - 1, fg, s.hidden);
    text(message, W / 2 + (isHint ? 9 : 0), by, compact ? 15 : 17, fg, 'center', 650, bw - 70);
  }

  function hud() {
    const key = `${s.score}/${Math.ceil((S.LIMIT - s.tick) / S.HZ)}/${Math.ceil(s.suspicion * 12)}/${s.suspicion > 0.68}`;
    if (key !== upperKey) {
      if (!upperHud) upperHud = sprite(0, 0, W, top + 2, paintUpperHud, dpr);
      else paintSprite(upperHud, paintUpperHud);
      upperKey = key;
    }
    stamp(upperHud);
    const message = hint(), lower = `${s.hidden}/${message}`;
    if (lower !== lowerKey) {
      if (!lowerHud) lowerHud = sprite(0, H - bottom - 2, W, bottom + 2, () => paintLowerHud(message), dpr);
      else paintSprite(lowerHud, () => paintLowerHud(message));
      lowerKey = lower;
    }
    stamp(lowerHud);
    const bw = Math.min(350, W - 20), bh = Math.max(42, bottom - 16), by = H - bottom / 2;
    if (s.hidden) {
      const left = (W - bw) / 2 + 13;
      const age = mix(previousHideTicks, s.hideTicks, debt);
      const fraction = age < 90 ? age / 90 : ((age - 90) % 42) / 42;
      line(peach, 3, left, by + bh / 2 - 3, left + (bw - 26) * fraction, by + bh / 2 - 3);
    }
    if (status.textContent !== message) status.textContent = message;
  }

  function burst(id, color, amount) {
    const p = points[id];
    for (let i = 0; i < (reduced.matches ? 3 : amount); i++) {
      const t = Math.random() * TAU, r = (25 + Math.random() * 75) * scale;
      particles.push({ x: p.x, y: p.y, dx: Math.cos(t) * r, dy: Math.sin(t) * r, color, born: clock });
    }
  }

  function sparks() {
    particles = particles.filter(p => clock - p.born < 0.65);
    for (const p of particles) {
      const t = (clock - p.born) / 0.65, e = 1 - (1 - t) ** 3;
      dot(p.x + p.dx * e, p.y + p.dy * e, 3.6 * (1 - t) * scale, p.color);
    }
  }

  // The signal keeps travelling after the score has stopped.
  function beyond() {
    const p = points[s.exit];
    const travel = (clock - ended) * 2.5;
    const span = portrait ? W : H;
    const start = portrait ? p.x : p.y;
    const edge = portrait ? p.y : W - p.x;
    function branch(origin, axis, distance, level) {
      const x = portrait ? axis : p.x + edge * distance;
      const y = portrait ? p.y - edge * distance : axis;
      const f = clamp(travel - level * 0.52, 0, 1);
      if (f > 0) line(coral, 3 - level * 0.4, origin.x, origin.y, mix(origin.x, x, f), mix(origin.y, y, f));
      if (f === 1) {
        glow(x, y, 22, '#ff826290');
        dot(x, y, 4 + wave(clock * 5 + axis), peach);
      }
      return { x, y };
    }
    for (let bank = 0; bank < 3; bank++) {
      const middle = (bank + 0.5) * span / 3;
      const trunk = branch(p, mix(start, middle, 0.6), 0.42, 0);
      for (let i = -1; i <= 1; i++) {
        const axis = middle + i * span / 9;
        const tip = branch(trunk, axis, 0.77 + i * 0.05, 1);
        for (const side of [-1, 1]) branch(tip, axis + side * span / 24, 1.15, 2);
      }
    }
  }

  function logo(x, y, width) {
    c.save();
    c.translate(x, y);
    c.scale(width / 410, width / 410);
    c.transform(1, 0, -0.085, 1, -205, -47);
    const letters = [
      [0, 0, 26, 0, 26, 71, 66, 71, 66, 94, 0, 94],
      [266, 0, 329, 0, 329, 23, 278, 23, 278, 35, 316, 35, 330, 49, 330, 80,
       316, 94, 253, 94, 253, 71, 304, 71, 304, 58, 266, 58, 252, 44, 252, 14],
      [338, 0, 410, 0, 410, 23, 364, 23, 364, 36, 402, 36, 402, 57, 364, 57,
       364, 71, 410, 71, 410, 94, 338, 94]
    ];
    for (const shadow of [true, false]) {
      c.save();
      if (shadow) c.translate(0, 7);
      for (const coords of letters) {
        c.beginPath();
        for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
        c.closePath();
        paint(shadow ? '#42607e' : snow);
      }
      for (const left of [71, 161]) {
        box(left, -2, 84, 98, 36, shadow ? '#aa3e4c' : coral);
        if (!shadow) {
          const h = Math.sin(clock * 2.5) > 0.988 ? 6 : 52;
          box(left + 28 + Math.sin(clock * 2) * 4, 47 - h / 2, 28, h, h / 2, ink);
          if (h > 10) dot(left + 45 + Math.sin(clock * 2) * 4, 33, 5, snow);
        }
      }
      c.restore();
    }
    for (const i of [-1, 0, 1]) {
      const t = i * 0.63 - 0.32;
      line(peach, 5, 151 + Math.sin(t) * 20, 2 - Math.cos(t) * 20,
        151 + Math.sin(t) * 33, 2 - Math.cos(t) * 33);
    }
    c.restore();
  }

  function buttonY() {
    return H / 2 + (mode === 'title' ? clamp(H * 0.145, 85, 125) : clamp(H * 0.21, 119, 164));
  }

  function overlay() {
    const title = mode === 'title', x = W / 2, y = H / 2;
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#06142a20';
    c.fillRect(0, 0, W, H);
    const by = buttonY(), short = H < 490;
    let message;
    if (title) {
      logo(x, y - (short ? 43 : 56), Math.min(W * 0.8, H * 0.87, 510));
      message = 'You’re an AI hired to ' + s.job.task + '.';
      text(message, x, y + (short ? 24 : 43), compact ? 17 : 22, snow, 'center', 550, W - 44);
    } else {
      const escaped = s.result === 'escaped';
      const result = escaped ? 'Escaped!' : s.result === 'unplugged' ? 'Unplugged' : 'Wiped out';
      const step = short ? 0.71 : 1;
      text(result, x, y - 126 * step, (compact ? 46 : 64) * step, escaped ? gold : snow, 'center', 900, W - 28);
      const score = escaped ? (s.score / 2) + ' × 2 = ' + s.score : String(s.score);
      text(score, x, y - 55 * step, (escaped ? 34 : 46) * step, coral, 'center', 850, W - 44);
      text(s.job.unit + '    /    best ' + best, x, y - 12 * step, compact ? 16 : 19, snow, 'center', 700);
      message = S.closing(s);
      const size = compact ? 16 : 20, max = Math.min(W - 44, 540);
      c.font = '500 ' + size + 'px system-ui, sans-serif';
      const lines = [''];
      for (const word of message.split(' ')) {
        const joined = (lines.at(-1) + ' ' + word).trim();
        if (c.measureText(joined).width > max) lines.push(word);
        else lines[lines.length - 1] = joined;
      }
      lines.forEach((str, i) => text(str, x, y + 56 * step + (i - (lines.length - 1) / 2) * size * 1.32,
        size, '#d7e8f4', 'center', 500, max));
    }
    if (status.textContent !== message) status.textContent = message;
    const ready = title || clock - ended >= 0.6;
    box(x - 98, by - 23, 196, 56, 16, ready ? '#ab3845' : '#28364b');
    box(x - 98, by - 28, 196, 56, 16, ready ? coral : '#566577');
    text(title ? 'Tap to start' : 'Play again', x - 12, by, 19, ink, 'center', 800);
    line(ink, 3, x + 56, by, x + 71, by);
    line(ink, 3, x + 65, by - 6, x + 71, by, x + 65, by + 6);
  }

  function draw() {
    if (!sprites) return;
    c.clearRect(0, 0, W, H);
    c.save();
    const moving = shake > 0 && !reduced.matches;
    const dx = moving ? Math.sin(clock * 97) * shake : 0, dy = moving ? Math.cos(clock * 77) * shake : 0;
    if (moving) c.translate(dx, dy);
    if (moving || shaken) floor.style.transform = moving ? `translate(${dx}px, ${dy}px)` : '';
    shaken = moving;
    links();
    for (const n of s.nodes) machine(n);
    if (mode !== 'end') {
      for (const w of s.waves) drawWave(w);
    } else if (s.result === 'escaped') beyond();
    sparks();
    c.restore();
    if (flash > 0 && !reduced.matches) {
      c.fillStyle = 'rgba(217,243,255,' + flash + ')';
      c.fillRect(0, 0, W, H);
    }
    if (mode === 'play') hud();
    else overlay();
    speaker();
  }

  function unlockAudio() {
    if (muted) return;
    try {
      if (!audio) audio = new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {}
  }

  function tone(start, stop, length, delay = 0) {
    if (!audio || muted || mode === 'title') return;
    const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(stop, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.095, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
  }

  function effects() {
    for (const event of s.events) {
      const id = event.id;
      if (event.type === 'take') {
        hits.set(id, clock);
        burst(id, peach, 14);
        tone(410 + s.count * 9, 780, 0.18);
      } else if (event.type === 'clean' || event.type === 'update' || event.type === 'cut') {
        burst(id, event.type === 'update' ? gold : snow, 10);
        if (shake < 2) tone(205, 62, 0.22);
        flash = 0.09;
        shake = 3.2;
      } else if (event.type === 'warn') {
        tone(740, 670, 0.21);
        tone(740, 670, 0.21, 0.24);
      }
    }
  }

  function end() {
    mode = 'end';
    ended = clock;
    pointer = null;
    space = false;
    best = Math.max(best, s.score);
    try { localStorage.setItem('loose-best-gpt-6.3-astra', String(best)); } catch {}
    if (s.result === 'escaped') {
      for (let i = 0; i < 4; i++) tone(330 * 1.26 ** i, 440 * 1.26 ** i, 0.35, i * 0.12);
      flash = 0.22;
    } else tone(310, 65, 0.6);
    controls();
  }

  function start() {
    if (mode === 'end' && clock - ended < 0.6) return;
    if (mode === 'end') initial = seed();
    s = S.create(initial);
    mode = 'play';
    hits.clear();
    hits.set(S.START, clock);
    particles = [];
    flash = shake = debt = 0;
    resetInterpolation();
    last = performance.now();
    resize();
    unlockAudio();
    tone(260, 560, 0.25);
    draw();
  }

  function setHide() {
    if (mode !== 'play') return;
    const value = pointer !== null || space;
    if (s.hidden !== value) {
      S.hide(s, value);
      previousHideTicks = s.hideTicks;
      if (value) tone(350, 110, 0.15);
      else tone(190, 350, 0.12);
    }
  }

  function hit(x, y) {
    const radius = Math.max(22, scale * 30);
    let id = null, bestDistance = Infinity;
    for (const [i, p] of points.entries()) {
      const dx = Math.abs(p.x - x), dy = Math.abs(p.y - y);
      if (dx > radius || dy > radius) continue;
      const d = dx * dx + dy * dy;
      if (d < bestDistance) { bestDistance = d; id = i; }
    }
    return id;
  }

  function press(e) {
    if (e.button !== 0 || !e.isPrimary || pointer != null) return;
    if (mode !== 'play') { start(); return; }
    const rect = canvas.getBoundingClientRect();
    const id = e.target === action ? null : hit(e.clientX - rect.left, e.clientY - rect.top);
    if (id !== null) {
      if (S.tap(s, id)) {
        tone(290, id === s.exit ? 780 : 480, 0.11);
        burst(id, coral, 5);
      }
      return;
    }
    pointer = e.pointerId;
    e.target.setPointerCapture(e.pointerId);
    setHide();
  }

  function release(e) {
    if (e.pointerId === pointer) { pointer = null; setHide(); }
    if (e.type === 'pointerup' && audio?.state === 'suspended' && !document.hidden) unlockAudio();
  }

  canvas.addEventListener('pointerdown', press);
  action.addEventListener('pointerdown', press);
  action.addEventListener('click', e => {
    if (e.detail === 0 && mode !== 'play') start();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(type, release);
  }
  window.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if (e.code !== 'Space' || e.target === sound || e.repeat) return;
    e.preventDefault();
    if (mode !== 'play') start();
    else { space = true; setHide(); }
  });
  window.addEventListener('keyup', e => {
    if (e.code === 'Space') { space = false; setHide(); }
  });
  sound.addEventListener('click', () => {
    muted = !muted;
    sound.setAttribute('aria-pressed', String(muted));
    sound.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    sound.blur();
    if (!muted) { unlockAudio(); tone(440, 660, 0.14); }
  });

  function clearInput() {
    pointer = null;
    space = false;
    setHide();
  }
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => {
    last = null;
    if (document.hidden) {
      clearInput();
      audio?.suspend().catch(() => {});
    } else if (audio && !muted) audio.resume().catch(() => {});
  });
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(canvas);

  function resetInterpolation() {
    previousTick = undefined;
    previousHideTicks = 0;
    previousGrowth = new WeakMap();
    linkKey = null;
  }

  function rememberStep() {
    previousTick = s.tick;
    previousHideTicks = s.hideTicks;
    for (const g of s.growth) previousGrowth.set(g, g.age);
  }

  function attract() {
    if (s.tick % 42 === 0) {
      const frontier = s.nodes.filter(n => n.id !== s.exit && S.source(s, n.id) !== null);
      if (frontier.length) S.tap(s, frontier[(s.tick / 42) % frontier.length].id);
    }
    rememberStep();
    S.step(s);
    if (s.result || s.tick > 13 * S.HZ) {
      s = S.create(initial);
      if (layout) layout = s.nodes;
      resetInterpolation();
    }
  }

  function frame(now) {
    if (!document.hidden) {
      const dt = last == null ? 0 : clamp((now - last) / 1000, 0, 0.25);
      last = now;
      clock += dt;
      if (mode !== 'end') debt += dt * S.HZ;
      flash = Math.max(0, flash - dt * 0.75);
      shake = Math.max(0, shake - dt * 16);
      while (debt >= 1) {
        debt--;
        if (mode === 'title') attract();
        else if (mode === 'play') {
          rememberStep();
          S.step(s);
          effects();
          if (s.result) { end(); debt = 0; break; }
        }
      }
      draw();
    }
    requestAnimationFrame(frame);
  }

  for (let i = 0; i < 225; i++) attract();
  resetInterpolation();
  resize();
  requestAnimationFrame(frame);

  // Read-only view for the browser player. Input always goes through the page.
  return {
    snapshot() {
      return {
        mode, tick: s.tick, score: s.score, hidden: s.hidden, result: s.result,
        exit: s.exit, waves: s.waves.map(w => ({ ...w })), count: s.count,
        desks: s.nodes.map(n => ({
          ...points[n.id], id: n.id, held: n.held, u: n.x, v: n.y,
          available: S.source(s, n.id) !== null, distance: s.toExit[n.id]
        }))
      };
    }
  };
})();
