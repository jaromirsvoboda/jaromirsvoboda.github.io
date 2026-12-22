(() => {
  'use strict';
  const F = window.Factory, $ = id => document.getElementById(id);
  const game = $('game'), canvas = document.querySelector('canvas');
  const g = canvas.getContext('2d');
  const floor = document.createElement('canvas'), base = floor.getContext('2d', { alpha: false });
  const lamp = document.createElement('canvas'), light = lamp.getContext('2d');
  const overlay = document.createElement('canvas'), foreground = overlay.getContext('2d');
  for (const layer of [floor, lamp, overlay]) {
    layer.className = 'paint-layer';
    layer.setAttribute('aria-hidden', 'true');
  }
  lamp.classList.add('lamp');
  canvas.before(floor);
  canvas.after(lamp, overlay);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2, gold = '#ffcc41', mint = '#85ffe1', red = '#ff7042';
  let s, phase, seconds = 0, phaseTime = 0, accumulator = 0, last;
  let w, h, top, bottom, left, right, portrait, sx, sy, unit, pixel;
  let muted = false, audio, press, best = null, shake = 0, flash = 0;
  let effects = [], rotation = new WeakMap(), previous = new WeakMap();
  let previousLight, sprites, night, pool, cones, bulb, shaken = false;
  let lightBounds, overlayDirty = false;
  let hudTick = -1;

  function box(c, x, y, width, height, radius, fill, stroke, weight = 1) {
    c.beginPath();
    c.roundRect(x, y, width, height, radius);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(); }
  }

  function dot(c, x, y, radius, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, radius, 0, tau);
    c.fill();
  }

  function line(c, x, y, xx, yy, color, size) {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(xx, yy);
    c.stroke();
  }

  function gradient(c, y, height, ...colors) {
    const grad = c.createLinearGradient(0, y, 0, y + height);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length - 1), v));
    return grad;
  }

  function glow(c, x, y, radius, color) {
    const grad = c.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + '00');
    dot(c, x, y, radius, grad);
  }

  function bolt(c, x, y, size = 2) {
    dot(c, x, y + 1, size, '#100f0d');
    dot(c, x, y - 0.6, size * 0.78, '#8e8477');
    line(c, x - size / 2, y, x + size / 2, y - 1, '#37332a', 1);
  }

  function project(p) {
    return portrait ? { x: right - p.y * sy, y: top + p.x * sx }
      : { x: left + p.x * sx, y: top + p.y * sy };
  }

  function pointer(e) {
    return portrait ? { x: (e.clientY - top) / sx, y: (right - e.clientX) / sy }
      : { x: (e.clientX - left) / sx, y: (e.clientY - top) / sy };
  }

  function resize() {
    const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(2, window.devicePixelRatio || 1);
    if (!width || !height || (w === width && h === height && pixel === ratio)) return;
    w = width; h = height; pixel = ratio;
    lightBounds = null;
    overlayDirty = false;
    for (const [layer, context] of [[floor, base], [canvas, g], [lamp, light], [overlay, foreground]]) {
      layer.width = Math.round(w * pixel);
      layer.height = Math.round(h * pixel);
      context.setTransform(pixel, 0, 0, pixel, 0, 0);
    }
    const sound = $('sound').getBoundingClientRect();
    const margins = getComputedStyle($('controls'));
    top = sound.bottom + 9;
    bottom = h - parseFloat(margins.bottom) - (h <= 500 ? 47 : 57);
    left = parseFloat(margins.left) - 10;
    right = w - parseFloat(margins.right) + 10;
    const turned = portrait !== (bottom - top > right - left);
    portrait = bottom - top > right - left;
    if (turned) rotation = new WeakMap();
    sx = (portrait ? bottom - top : right - left) / 1000;
    sy = (portrait ? right - left : bottom - top) / 600;
    unit = Math.min(sx, sy);
    paintFloor();
    buildSprites();
  }

  function stripes(c, x, y, width, height, color) {
    c.save();
    c.beginPath();
    c.rect(x, y, width, height);
    c.clip();
    for (let t = -height; t < width; t += 14) line(c, x + t, y + height, x + t + height, y, color, 7);
    c.restore();
  }

  function paintFloor() {
    const c = base;
    c.fillStyle = '#141310';
    c.fillRect(0, 0, w, h);
    c.save();
    if (portrait) { c.translate(right, top); c.rotate(Math.PI / 2); }
    else c.translate(left, top);
    c.scale(sx, sy);
    let seed = 41;
    const noise = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296;
    for (let y = -20; y < 620; y += 80) {
      for (let x = -20; x < 1020; x += 80) {
        const tone = 41 + Math.floor(noise() * 7);
        box(c, x + 1, y + 1, 78.5, 78.5, 3, `rgb(${tone + 8},${tone + 3},${tone - 3})`, '#3d3932');
        for (const i of [6, 74]) for (const j of [6, 74]) dot(c, x + i, y + j, 1.25, '#25221e');
      }
    }
    for (let i = 0; i < 13000; i++) {
      const x = noise() * 1000, y = noise() * 600;
      line(c, x, y, x + noise() * 5, y - noise() * 3, i % 2 ? '#f6d5820b' : '#09070624', 1);
    }
    // A ribbed power trunk and a pair of copper lines run out to each press.
    for (const m of s.machines) {
      const end = m.y < 300 ? 0 : 600;
      line(c, m.x, end, m.x, m.y, '#181715', 46);
      line(c, m.x, end, m.x, m.y, '#4d483e', 39);
      c.setLineDash([3, 5]);
      line(c, m.x, end, m.x, m.y, '#272622', 39);
      c.setLineDash([]);
      for (const offset of [-28, 27]) {
        line(c, m.x + offset, end, m.x + offset, m.y, '#211914', 7);
        line(c, m.x + offset, end, m.x + offset, m.y, '#986745', 3);
      }
      box(c, m.x - 56, m.y - 54, 112, 108, 12, '#231f19', '#817055', 2);
      for (const side of [-1, 1]) {
        const x = m.x + side * 71 - 7;
        box(c, x - 3, m.y - 26, 20, 52, 4, '#211d18', '#50483c');
        for (let i = -20; i < 25; i += 6) line(c, x, m.y + i, x + 14, m.y + i, '#514a40', 2);
      }
    }
    for (const [width, color] of [[48, '#1b1917'], [43, '#6d6354'], [39, '#332f2b'], [32, '#4d473c']]) {
      for (const y of F.Y) line(c, 68, y, 932, y, color, width);
      for (const x of F.X) line(c, x, 58, x, 542, color, width);
    }
    c.setLineDash([14, 11]);
    for (const y of F.Y) line(c, 68, y, 932, y, '#c2a15f', 3);
    for (const x of F.X) line(c, x, 58, x, 542, '#c2a15f', 3);
    c.setLineDash([]);
    for (const x of F.X) for (const y of F.Y) {
      box(c, x - 24, y - 24, 48, 48, 6, '#282521', '#787062', 2);
      box(c, x - 19, y - 19, 38, 38, 4, '#454138', '#100f0e');
      for (let i = -14; i <= 14; i += 7) line(c, x - 13, y + i, x + 13, y + i, '#221f1b', 3);
      stripes(c, x - 18, y - 23, 36, 5, '#d6a440');
      stripes(c, x - 18, y + 18, 36, 5, '#d6a440');
    }
    // The perimeter rails also frame the floor on tall screens.
    for (let side = 0; side < 4; side++) {
      c.save();
      const long = side % 2 === 0;
      c.translate([0, 1000, 1000, 0][side], [0, 0, 600, 600][side]);
      c.rotate(side * Math.PI / 2);
      const n = long ? 1000 : 600;
      box(c, 0, 0, n, 22, 0, gradient(c, 0, 22, '#151410', '#4c463c', '#211e19', '#141310'));
      stripes(c, 36, 6, 90, 8, '#b38839');
      stripes(c, n - 126, 6, 90, 8, '#b38839');
      for (let i = 25; i < n; i += 138) bolt(c, i, 9, 3);
      for (let i = 175; i < n - 120; i += 215) {
        box(c, i - 16, 5, 32, 11, 3, '#15130f');
        box(c, i - 12, 8, 24, 5, 1, '#fdae31');
        glow(c, i, 11, 42, '#ff962456');
      }
      c.restore();
    }
    c.restore();
    for (const y of [0, bottom]) {
      const height = y === 0 ? top : h - bottom;
      box(c, 0, y, w, height, 0, gradient(c, y, height, '#25231f', '#131311', '#1d1b18'), '#090807', 3);
      line(c, 0, y + 2, w, y + 2, '#4b463d', 1);
      for (const x of [9, w - 9]) for (const dy of [9, height - 9]) bolt(c, x, y + dy, 3);
      if (y) for (const x of [w * 0.15, w * 0.85]) {
        for (let i = -3; i <= 3; i++) box(c, x + i * 7, y + height / 2 - 11, 4, 22, 2, '#0f0e0d', '#2e2a25');
      }
    }
  }

  // Sprite coordinates use the original drawing units. Rebuild at every DPR change.
  function sprite(x, y, width, height, paint, density = unit * pixel) {
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.ceil(width * density));
    image.height = Math.max(1, Math.ceil(height * density));
    const c = image.getContext('2d');
    c.setTransform(image.width / width, 0, 0, image.height / height,
      -x * image.width / width, -y * image.height / height);
    paint(c);
    return { image, x, y, width, height };
  }

  function stamp(c, art) {
    c.drawImage(art.image, art.x, art.y, art.width, art.height);
  }

  function machineBody(g, hp) {
    const broken = !hp;
    box(g, -49, -42, 98, 96, 12, '#100f0dbb');
    box(g, -47, -47, 94, 94, 10, '#252523', '#110f0d', 3);
    const steel = gradient(g, -45, 86, '#a39986', '#665f55', '#484740');
    box(g, -46, -47, 92, 85, 9, broken ? '#413b35' : steel, '#2b2723', 2);
    line(g, -37, -45, 37, -45, broken ? '#5c5144' : '#cebf9e', 2);
    for (const x of [-38, 38]) {
      bolt(g, x, -38, 3);
      bolt(g, x, 31, 3);
      box(g, x - 4, -23, 8, 40, 2, '#201f1d');
      for (let j = 0; j < 5; j++) {
        const on = hp > j * 20;
        box(g, x - 2, 10 - j * 7, 4, 5, 1, on ? (hp > 35 ? mint : red) : '#423c34');
      }
    }
    g.save();
    g.translate(0, -4);
    dot(g, 0, 0, 34, '#242220');
    dot(g, 0, 0, 31, '#827b6a');
    dot(g, 0, 0, 29, '#181c1c');
    if (!broken) glow(g, 0, 0, 31, '#3dc1ab9f');
    else for (const dir of [-1, 1]) line(g, -15, -15 * dir, 15, 15 * dir, red, 7);
    g.restore();
    box(g, -28, 34, 56, 10, 2, '#191713');
    stripes(g, -26, 35, 52, 8, broken ? '#634637' : '#e5ac38');
  }

  function rotor(g) {
    for (let k = 0; k < 8; k++) {
      g.rotate(tau / 8);
      g.beginPath();
      g.moveTo(-2, -8);
      g.quadraticCurveTo(-14, -18, -4, -26);
      g.lineTo(9, -23);
      g.lineTo(3, -9);
      g.fillStyle = '#746f60';
      g.fill();
      line(g, -4, -26, 9, -23, '#bcb19b', 1.8);
  }
  dot(g, 0, 0, 10, '#252724');
  dot(g, 0, 0, 6, '#7ce4cc');
  dot(g, 0, 0, 3, '#253430');
  }

  function machine(m, i) {
    const p = project(m), broken = !m.hp;
    const level = Math.ceil(m.hp / 20), key = level * 2 + Number(m.hp > 35);
    if (!sprites.machines[key]) {
      // The casing and LEDs only change at these discrete health thresholds.
      sprites.machines[key] = sprite(-52, -52, 104, 109, c => machineBody(c, m.hp));
    }
    g.save();
    g.translate(p.x, p.y);
    g.scale(unit, unit);
    stamp(g, sprites.machines[key]);
    if (!broken) {
      g.translate(0, -4);
      g.rotate(seconds * (1.45 + 0.14 * i) + i);
      stamp(g, sprites.rotor);
    } else {
      for (let k = 0; k < 6; k++) {
        const t = (seconds * 0.6 + k / 6) % 1;
        dot(g, Math.sin(k + t * 5) * 10, -4 - t * 74, 5 + t * 13, `rgba(155,146,133,${0.38 * (1 - t)})`);
      }
    }
    g.restore();
  }

  function cargo(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    box(g, -12, -11, 24, 25, 2, '#98552a', '#301d11', 2);
    box(g, -12, -13, 24, 22, 2, '#e89647', '#543116', 1.5);
    line(g, -10, -11, 10, -11, '#ffd27b', 2);
    box(g, -3, -13, 6, 24, 0, '#ffcb75');
    box(g, -10, 1, 6, 5, 0, '#fff0c1');
    g.restore();
  }

  function robotBody(g, loaded) {
    const beam = g.createLinearGradient(19, 0, 68, 0);
    beam.addColorStop(0, '#a4ffef55');
    beam.addColorStop(1, '#a4ffef00');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(17, -9); g.lineTo(67, -22); g.lineTo(67, 22); g.lineTo(17, 9);
    g.fill();
    for (const y of [-20, 20]) {
      box(g, -17, y - 4, 34, 8, 3, '#191a1b', '#a8a393', 1.4);
      for (let x = -14; x < 15; x += 6) line(g, x, y - 3, x, y + 3, '#676762', 2);
    }
    box(g, -22, -18, 45, 36, 7, '#211c16', '#151411', 3);
    box(g, -21, -17, 43, 34, 6, '#d9d3bb', '#fff4d1', 1.8);
    box(g, -18, -14, 27, 28, 3, '#595952', '#837f74', 1.5);
    for (let y = -9; y <= 9; y += 6) line(g, -14, y, 2, y, '#302d28', 2);
    if (loaded) cargo(g, -6, 0, 1.03);
    box(g, 8, -15, 14, 30, 5, '#192627', '#0d1414', 1.5);
    for (const y of [-6, 6]) {
      glow(g, 16, y, 10, '#46ffef99');
      box(g, 14, y - 3, 5, 6, 2, '#acffef');
    }
    for (const y of [-11, 11]) dot(g, -20, y, 2, '#ff6f39');
  }

  function position(r, alpha) {
    const old = previous.get(r);
    if (!old || Math.hypot(r.x - old.x, r.y - old.y) > r.speed / F.HZ + 0.01) return r;
    return { x: old.x + (r.x - old.x) * alpha, y: old.y + (r.y - old.y) * alpha };
  }

  function robot(r, elapsed, alpha) {
    const p = project(position(r, alpha));
    let dx = r.dx, dy = r.dy;
    const dest = r.state === 'back' ? r.back : r.target;
    if (dest) { dx = dest.x - r.x; dy = dest.y - r.y; }
    const heading = Math.atan2(dy, dx) + (portrait ? Math.PI / 2 : 0);
    let angle = rotation.get(r) ?? heading;
    angle += Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle)) * Math.min(1, elapsed * 18);
    rotation.set(r, angle);
    g.save();
    g.translate(p.x, p.y);
    g.scale(unit * 1.08, unit * 1.08);
    dot(g, 0, 5, 25, '#0a0805a0');
    g.rotate(angle);
    stamp(g, sprites.robots[Number(r.cargo)]);
    g.restore();
  }

  function buildSprites() {
    sprites = {
      machines: [],
      rotor: sprite(-29, -29, 58, 58, rotor),
      robots: [false, true].map(loaded => sprite(-26, -27, 96, 54, c => robotBody(c, loaded), unit * pixel * 1.08)),
      damage: sprite(-84, -84, 168, 168, c => glow(c, 0, 0, 84, '#ff601c85')),
      reveal: sprite(-62, -62, 124, 124, c => glow(c, 0, 0, 62, '#ff441bb5'))
    };
    const radius = F.LIGHT;
    night = sprite(-radius * 1.33, -radius * 1.33, radius * 2.66, radius * 2.66, c => {
      const grad = c.createRadialGradient(0, 0, radius * 0.62, 0, 0, radius * 1.33);
      grad.addColorStop(0, '#0f0b0700');
      grad.addColorStop(0.52, '#0f0b074a');
      grad.addColorStop(1, '#0e0b0980');
      c.fillStyle = grad;
      c.fillRect(-radius * 1.33, -radius * 1.33, radius * 2.66, radius * 2.66);
    });
    pool = sprite(-radius * 1.42, -radius * 1.42, radius * 2.84, radius * 2.84, c => {
      const grad = c.createRadialGradient(0, 0, 0, 0, 0, radius * 1.42);
      grad.addColorStop(0, '#ffc84056');
      grad.addColorStop(0.49, '#ffbb3263');
      grad.addColorStop(0.67, '#ffbc276f');
      grad.addColorStop(0.72, '#ffb1194b');
      grad.addColorStop(1, '#ffb61100');
      dot(c, 0, 0, radius * 1.42, grad);
    });
    bulb = sprite(-70, -68, 140, 140, c => {
      glow(c, 0, 2, 68, '#ffcc3eae');
      c.globalCompositeOperation = 'screen';
      box(c, -16, 0, 32, 19, 5, '#fff0a1');
    });
    // The light cone is stretched along its axis. Only the gradient's endpoint
    // depends on its length, so cache a small set of those variations.
    cones = [];
  }

  function cone(fraction) {
    const key = Math.max(1, Math.round(fraction * 32));
    if (cones[key]) return cones[key];
    const image = document.createElement('canvas');
    image.width = Math.max(64, Math.ceil(2.2 * F.LIGHT * unit * pixel));
    image.height = 192;
    const c = image.getContext('2d'), r = F.LIGHT;
    c.setTransform(image.width / (2.2 * r), 0, 0, image.height, image.width / 2, 0);
    c.globalCompositeOperation = 'screen';
    const grad = c.createLinearGradient(0, 0, 0, 32 / key);
    grad.addColorStop(0, '#ffc23012');
    grad.addColorStop(0.58, '#ffb32108');
    grad.addColorStop(1, '#ffb32100');
    c.fillStyle = grad;
    for (let i = 0; i < 10; i++) {
      const t = 0.69 + i * 0.042;
      c.beginPath();
      c.moveTo(-14, 0); c.lineTo(-r * t, 1); c.lineTo(r * t, 1); c.lineTo(14, 0);
      c.fill();
    }
    cones[key] = image;
    return image;
  }

  function spotlight(alpha, shakeX, shakeY) {
    // Pointer input is applied immediately. The autonomous demo light follows
    // the same interpolation as its robots.
    const aim = phase === 'start' && previousLight ? {
      x: previousLight.x + (s.light.x - previousLight.x) * alpha,
      y: previousLight.y + (s.light.y - previousLight.y) * alpha
    } : s.light;
    const p = project(aim), ax = portrait ? sy : sx, ay = portrait ? sx : sy;
    const rx = F.LIGHT * 1.33 * ax, ry = F.LIGHT * 1.33 * ay;
    const l = p.x - rx, r = p.x + rx, t = p.y - ry, b = p.y + ry;
    g.save();
    g.beginPath(); g.rect(0, top, w, bottom - top); g.clip();
    g.fillStyle = '#0e0b0980';
    // Fill outside the cached radial hole, with no overlapping dark rectangles.
    g.fillRect(0, top, w, Math.max(0, t - top));
    g.fillRect(0, Math.min(bottom, b), w, Math.max(0, bottom - b));
    g.fillRect(0, t, Math.max(0, l), 2 * ry);
    g.fillRect(Math.min(w, r), t, Math.max(0, w - r), 2 * ry);
    g.translate(p.x, p.y); g.scale(ax, ay);
    stamp(g, night);
    g.restore();

    light.save();
    light.beginPath(); light.rect(0, top, w, bottom - top); light.clip();
    light.scale(ax, ay);
    const ox = w * 0.28 / ax, oy = (top - 8) / ay;
    const dx = p.x / ax - ox, dy = p.y / ay - oy, length = Math.hypot(dx, dy);
    const padX = F.LIGHT * 1.42 * ax + 3, padY = F.LIGHT * 1.42 * ay + 3;
    lightBounds = {
      x: Math.min(ox * ax, p.x) - padX + shakeX,
      y: Math.min(oy * ay, p.y) - padY + shakeY,
      width: Math.abs(dx * ax) + 2 * padX,
      height: Math.abs(dy * ay) + 2 * padY
    };
    light.translate(ox, oy);
    light.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    light.globalCompositeOperation = 'screen';
    if (length > 0) light.drawImage(cone(length / (length + F.LIGHT * 0.5)),
      -1.1 * F.LIGHT, 0, 2.2 * F.LIGHT, length);
    light.fillStyle = '#ffe296a8';
    light.beginPath();
    for (let i = 0; i < 60; i++) {
      const t = (i * 0.174 + seconds * 0.048) % 1;
      const x = Math.sin(i * 19.7 + seconds * 0.2) * t * F.LIGHT * 0.84;
      const y = t * length, r = (i % 3 + 1) * 0.47;
      light.moveTo(x + r, y); light.arc(x, y, r, 0, tau);
    }
    light.fill();
    light.translate(0, length); stamp(light, pool); light.translate(0, -length);
    stamp(light, bulb);
    light.restore();
  }

  function damage(m, i, alpha) {
    const g = foreground;
    if (!m.hp || m.hp === 100 && !m.sparks) return;
    const p = project(m);
    g.save();
    g.translate(p.x, p.y);
    g.scale(unit, unit);
    g.lineWidth = m.sparks ? 5 : 3;
    g.strokeStyle = '#21160f';
    g.beginPath();
    g.arc(0, 0, 55, 0, tau);
    g.stroke();
    g.strokeStyle = m.sparks ? '#ff723a' : '#dd9149';
    g.beginPath();
    g.arc(0, 0, 55, -tau / 4, tau * (((previous.get(m)?.hp ?? m.hp) * (1 - alpha) + m.hp * alpha) / 100 - 0.25));
    g.stroke();
    if (m.sparks) {
      stamp(g, sprites.damage);
      for (let k = 0; k < 23; k++) {
        const f = (seconds * 2.4 + k * 0.309) % 1;
        const a = i + k * 2.4 + Math.floor(seconds * 2.4 + k * 0.309);
        const x = Math.cos(a), y = Math.sin(a);
        const d = 13 + f * 72, d2 = d + 18 * (1 - f);
        line(g, x * d, y * d, x * d2, y * d2, k % 2 ? '#ffb233' : '#fff1aa', 3.8 * (1 - f));
      }
    }
    g.restore();
  }

  function reveal(alpha) {
    const g = foreground;
    g.fillStyle = '#ffdb8624';
    g.fillRect(0, top, w, bottom - top);
    for (const r of s.robots) {
      if (!r.bad) continue;
      const p = project(position(r, alpha));
      g.save();
      g.translate(p.x, p.y);
      g.scale(unit, unit);
      stamp(g, sprites.reveal);
      g.strokeStyle = '#ff532a';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(0, 0, 31, 0, tau);
      g.stroke();
      g.translate(0, -37);
      g.rotate(tau / 8);
      box(g, -13, -13, 26, 26, 4, '#ff5429', '#27120a', 2);
      g.rotate(-tau / 8);
      box(g, -2.5, -10, 5, 12, 1, '#20120a');
      dot(g, 0, 7, 2.8, '#20120a');
      g.restore();
    }
  }

  function beep(start, end, duration, volume, type = 'sine', delay = 0) {
    if (!audio || muted || document.hidden) return;
    const t = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  function enableAudio() {
    if (muted || !window.AudioContext) return;
    if (!audio) audio = new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  }

  function emit() {
    for (const e of s.events) {
      if (phase !== 'play') continue;
      const { type } = e;
      if (type === 'caught') {
        beep(1450, 150, 0.18, 0.12, 'triangle');
        beep(750, 1360, 0.24, 0.1, 'sine', 0.095);
      }
      if (type === 'fine' || type === 'break') beep(240, 46, 0.47, 0.1, 'sawtooth');
      if (type === 'sale') beep(790, 1060, 0.09, 0.025);
      if (type === 'arrive') beep(340, 620, 0.15, 0.04, 'triangle');
      if (['caught', 'fine', 'break'].includes(type)) {
        shake = type === 'break' ? 8 : 4;
        flash = 0.12;
      }
      effects.push({ ...e, age: 0 });
    }
    s.events.length = 0;
  }

  function drawEffect(e) {
    const g = foreground;
    const p = project(e), t = e.age, good = e.type === 'caught';
    const color = good || e.type === 'sale' ? mint : red;
    const size = Math.max(unit, 0.82);
    g.save();
    g.translate(p.x, p.y);
    g.scale(size, size);
    if (e.type === 'arrive') {
      g.strokeStyle = gold;
      g.globalAlpha = Math.max(0, 1 - t * 1.7);
      g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 18 + t * 49, 0, tau); g.stroke();
    } else if (e.type !== 'sale') {
      if (e.type === 'fine') {
        g.globalAlpha = Math.min(1, 2 - t);
        box(g, -20, -14, 36, 31, 5, '#22211faa', '#706c64', 2);
        line(g, -12, -9, 6, 9, '#b45339', 3);
        line(g, -12, 9, 6, -9, '#b45339', 3);
        g.save();
        g.translate(Math.min(1, t * 4) * 24, 12 - Math.sin(Math.min(1, t * 4) * Math.PI) * 22);
        g.rotate(Math.min(1, t * 4) * 2.5);
        cargo(g, 0, 0, 0.96);
        g.restore();
      }
      g.globalAlpha = Math.max(0, 1 - t * 1.7);
      for (let i = 0; i < 28; i++) {
        const a = i * 2.4, d = (30 + (i % 6) * 14) * (1 - Math.exp(-5 * t));
        const x = Math.cos(a) * d, y = Math.sin(a) * d + 86 * t * t;
        box(g, x, y, 4 + i % 5, 4, 1, i % 3 ? color : '#fff9be');
      }
    }
    if (e.dock && t < 0.48) {
      const dock = project(e.dock), f = t / 0.48;
      const travel = f * f * (3 - 2 * f);
      cargo(g, (dock.x - p.x) * travel / size, (dock.y - p.y) * travel / size - Math.sin(Math.PI * f) * 24,
        (1 - f * f) * unit / size);
    }
    if (e.value) {
      const sale = e.type === 'sale', k = sale ? 0.8 : 1.4;
      const text = sale ? '+$8' : good ? 'Saboteur +$40' : 'Worker -$85';
      g.font = '900 ' + (sale ? 16 : 20) + 'px system-ui';
      const margin = (g.measureText(text).width + 8) * size / 2;
      const x = (Math.min(w - margin, Math.max(margin, p.x)) - p.x) / size;
      const rise = 29 + 24 * Math.min(1, t / k);
      const y = p.y - rise * size < top + 8 ? rise : -rise;
      g.textAlign = 'center';
      g.globalAlpha = Math.max(0, Math.min(1, (k - t) * 4));
      g.lineWidth = 5; g.lineJoin = 'round';
      g.strokeStyle = '#100f0e'; g.strokeText(text, x, y);
      g.fillStyle = color; g.fillText(text, x, y);
    }
    g.restore();
  }

  function draw(dt) {
    const alpha = s.result ? 1 : accumulator;
    const moving = shake > 0 && !motion.matches;
    const dx = moving ? Math.sin(seconds * 122) * shake : 0;
    const dy = moving ? Math.cos(seconds * 97) * shake : 0;
    if (moving || shaken) floor.style.transform = moving ? `translate(${dx}px, ${dy}px)` : '';
    shaken = moving;
    g.clearRect(0, 0, w, h);
    if (lightBounds) {
      light.clearRect(lightBounds.x, lightBounds.y, lightBounds.width, lightBounds.height);
      lightBounds = null;
    }
    if (overlayDirty) foreground.clearRect(0, 0, w, h);
    overlayDirty = Boolean(s.result || effects.length || flash > 0 || s.machines.some(m => m.hp > 0 && (m.hp < 100 || m.sparks)));
    for (const context of [g, light, foreground]) {
      context.save();
      if (moving) context.translate(dx, dy);
    }
    s.machines.forEach(machine);
    for (const r of s.robots) robot(r, dt, alpha);
    if (s.result) reveal(alpha);
    else {
      spotlight(alpha, dx, dy);
      s.machines.forEach((m, i) => damage(m, i, alpha));
    }
    effects = effects.filter(e => (e.age += dt) < 2);
    for (const e of effects) drawEffect(e);
    if (flash > 0 && !motion.matches) {
      foreground.fillStyle = `rgba(255,230,168,${flash})`;
      foreground.fillRect(0, 0, w, h);
    }
    shake = Math.max(0, shake - dt * 30);
    flash = Math.max(0, flash - dt);
    for (const context of [g, light, foreground]) context.restore();
  }

  function money(n) {
    return (n < 0 ? '-$' : '$') + Math.abs(n);
  }

  function setPhase(next) {
    phase = game.dataset.phase = next;
    phaseTime = 0;
    $('intro').hidden = $('start').hidden = next !== 'start';
    $('hud').hidden = next === 'start' || next === 'end';
    $('controls').hidden = next !== 'play';
    $('end').hidden = next !== 'end';
    press = null;
  }

  function hud() {
    const time = s.tick / F.HZ, left = Math.ceil(F.DURATION - time);
    const cash = $('cash'), score = money(s.score);
    if (cash.textContent !== score) cash.textContent = score;
    const clock = $('time'), label = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    if (clock.textContent !== label) clock.textContent = label;
    const fuses = $('fuses'), fuseLabel = s.broken + ' of 3 machines broken';
    if (fuses.getAttribute('aria-label') !== fuseLabel) {
      Array.from(fuses.children).forEach((el, i) => el.classList.toggle('blown', i < s.broken));
      fuses.setAttribute('aria-label', fuseLabel);
    }
    const order = $('order');
    if (order.hidden !== (time < 9)) order.hidden = time < 9;
    if (order.disabled !== (s.tick < s.nextOrder)) order.disabled = s.tick < s.nextOrder;
    const fill = Math.min(100, 100 * (1 - (s.nextOrder - s.tick) / (F.HZ * F.COOLDOWN))) + '%';
    if (order.style.getPropertyValue('--fill') !== fill) order.style.setProperty('--fill', fill);
    const hint = $('hint');
    let message = '';
    if (time < 4) message = s.caught ? 'Each delivery earns $8.' : 'Zap the robot by the sparks.';
    else if (time < 9) message = 'Move the light to stop the damage.';
    else if (time < 15) message = 'New robots can be saboteurs.';
    else if (time < 19) message = 'Three broken machines end the shift.';
    if (hint.textContent !== message) hint.textContent = message;
    if (hint.hidden !== !message) hint.hidden = !message;
    hudTick = s.tick;
  }

  function start() {
    if (phase !== 'start' && (phase !== 'end' || phaseTime < 0.6)) return;
    enableAudio();
    s = F.create(Math.floor(Math.random() * 4294967296));
    effects = [];
    rotation = new WeakMap();
    previous = new WeakMap();
    previousLight = null;
    last = performance.now();
    accumulator = flash = shake = 0;
    setPhase('play');
    hud();
    beep(340, 685, 0.22, 0.11, 'triangle');
  }

  function lesson() {
    if (s.fines > s.caught) return 'False alarms in AI tests can get expensive.';
    if (s.orders > 7) return 'Adding AI agents is easier than watching them all.';
    if (s.result === 'dawn' && !s.robots.some(r => r.bad)) return 'One clean shift is a small sample for an AI safety test.';
    if (s.result === 'dawn') return 'An AI that spots a test can be a model employee.';
    if (s.caught >= 3) return 'An AI safety check can still miss a few surprises.';
    return 'An AI that spots a test can save its best behaviour for it.';
  }

  function finish() {
    setPhase('reveal');
    effects = [];
    shake = 0;
    flash = 0.27;
    beep(110, 75, 0.3, 0.12, 'triangle');
    for (let i = 0; i < 3; i++) beep(490, 255, 0.08, 0.05, 'square', 0.13 * i);
    try {
      const saved = localStorage.getItem('lights-on-best-gpt-6.3-astra');
      if (saved !== null && Number.isFinite(+saved)) best = +saved;
      best = best === null ? s.score : Math.max(best, s.score);
      localStorage.setItem('lights-on-best-gpt-6.3-astra', String(best));
    } catch {
      best = best === null ? s.score : Math.max(best, s.score);
    }
    $('end').querySelector('h2').textContent = s.result === 'dawn' ? 'Dawn' : 'Factory stopped';
    $('final').textContent = 'Score ' + money(s.score);
    $('best').textContent = 'Best ' + money(best);
    $('lesson').textContent = lesson();
  }

  function demo() {
    s = F.create(69);
    Object.assign(s.robots[1], { x: 352, y: 300, col: 2, row: 1 });
    Object.assign(s.robots[0], { x: 710, y: 300, col: 3 });
    F.aim(s, 393, 300);
    previous = new WeakMap();
    previousLight = null;
    rotation = new WeakMap();
  }

  function frame(now) {
    if (document.hidden) { requestAnimationFrame(frame); return; }
    const dt = last === undefined ? 0 : Math.min(0.25, Math.max(0, (now - last) / 1000));
    last = now;
    seconds += dt;
    phaseTime += dt;
    if (phase === 'start' || phase === 'play') {
      accumulator += dt * F.HZ;
      while (accumulator >= 1) {
        accumulator--;
        if (phase === 'start' && s.tick >= 10 * F.HZ) demo();
        for (const m of s.machines) {
          let old = previous.get(m);
          if (!old) previous.set(m, old = {});
          old.hp = m.hp;
        }
        for (const r of s.robots) {
          let p = previous.get(r);
          if (!p) previous.set(r, p = {});
          p.x = r.x; p.y = r.y;
        }
        if (phase === 'start') {
          previousLight = { ...s.light };
          const lead = s.robots[1];
          F.aim(s, lead.x + lead.dx * 26, lead.y + lead.dy * 26);
        }
        F.step(s);
        emit();
        if (s.result) { finish(); break; }
      }
      if (phase !== 'start' && hudTick !== s.tick) hud();
    } else if (phase === 'reveal' && phaseTime >= 1.5) setPhase('end');
    draw(dt);
    requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', () => {
    last = undefined;
    press = null;
    if (document.hidden) audio?.suspend();
    else if (!muted) audio?.resume();
  });
  window.addEventListener('resize', resize);
  $('sound').addEventListener('click', () => {
    muted = !muted;
    $('sound').setAttribute('aria-pressed', String(muted));
    $('sound').setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
    if (muted) audio?.suspend();
    else {
      enableAudio();
      beep(580, 830, 0.12, 0.06);
    }
  });
  $('order').addEventListener('click', () => {
    if (phase === 'play' && F.order(s)) { emit(); hud(); }
  });
  game.addEventListener('click', e => {
    if (!e.target.closest('#sound, #order')) start();
  });

  function moveLight(e) {
    const p = pointer(e);
    F.aim(s, p.x, p.y);
  }
  canvas.addEventListener('pointerdown', e => {
    if (phase !== 'play' || !e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp };
    moveLight(e);
  });
  canvas.addEventListener('pointermove', e => {
    if (phase !== 'play' || !e.isPrimary || (e.pointerType !== 'mouse' && !press)) return;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) press.drag = true;
    moveLight(e);
  });
  canvas.addEventListener('pointerup', e => {
    if (!press || press.id !== e.pointerId || phase !== 'play') return;
    const p = pointer(e);
    if (!press.drag && e.timeStamp - press.time <= 350 && Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 10) {
      F.zap(s, p.x, p.y, Math.max(32, 24 / unit));
      emit();
      hud();
    }
    press = null;
  });
  canvas.addEventListener('pointercancel', () => { press = null; });
  demo();
  setPhase('start');
  resize();
  requestAnimationFrame(frame);
})();
