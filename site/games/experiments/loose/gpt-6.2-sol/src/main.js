'use strict';

const $ = id => document.getElementById(id);
const app = $('game');
const canvas = $('floor');
const screenContext = canvas.getContext('2d', { alpha: false });
let ctx = screenContext;
// Kept between frames: the floor, pictures of each machine in its looks, and the two lights.
const floorLayer = document.createElement('canvas');
const sprites = new Map();
const beams = {};
const backdrop = getComputedStyle(canvas.parentElement).backgroundColor;
// Growth before the last step, for drawing between steps.
let earlier = new WeakMap();
// What is drawn in this frame, and where the moving parts were in the last one.
let items = [];
let lastBoxes = [];
let looks = new Map();
let repaintAll = true;
let ratio = 1;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coral = '#ff927d';
const pale = '#ffe4d5';
let mode = 'start';
let seed = newSeed();
let game = LooseSim.create(seed);
let best = readBest();
let layout;
let particles = [];
let shake = 0;
let flash = 0;
let age = 0;
let nextDemoTap = 0;
let showGoalUntil = 0;
let endAt = 0;
let clock = 0;
let accumulator = 0;
let previous = performance.now();
let holdPointer = null;
let spaceHeld = false;
let muted = false;
let audio;

function newSeed() {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

function readBest() {
  try {
    const value = Number(localStorage.getItem('loose-best-gpt-6.2-sol'));
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  best = Math.max(best, score);
  try { localStorage.setItem('loose-best-gpt-6.2-sol', String(best)); } catch {}
}

function activateAudio() {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}

function tone(start, end, duration, volume, type = 'sine', delay = 0) {
  if (!audio || muted || mode === 'start' || audio.state !== 'running') return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const when = audio.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(start, when);
  osc.frequency.exponentialRampToValueAtTime(end, when + duration);
  gain.gain.setValueAtTime(0.001, when);
  gain.gain.linearRampToValueAtTime(volume, when + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(when);
  osc.stop(when + duration);
}

$('mute').addEventListener('click', () => {
  muted = !muted;
  $('mute').textContent = muted ? 'Sound off' : 'Sound on';
  $('mute').setAttribute('aria-pressed', String(muted));
  if (!muted) activateAudio();
});

function resize() {
  const box = canvas.getBoundingClientRect();
  ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(box.width * ratio);
  canvas.height = Math.round(box.height * ratio);
  const w = box.width;
  const h = box.height;
  const portrait = h > w;
  const mx = Math.min(36, w * 0.045);
  const my = Math.min(36, h * 0.045);
  const cell = Math.min((w - 2 * mx) / (portrait ? 5 : 6), (h - 2 * my) / (portrait ? 6 : 5));
  const desk = Math.max(26, Math.min(54, cell * 0.68));
  layout = { w, h, portrait, mx, my, width: w - 2 * mx, height: h - 2 * my, desk, hit: Math.max(22, desk / 2 + 5.5) };
  particles = [];
  // Setting the canvas size resets the line ends.
  screenContext.lineCap = 'round';
  screenContext.lineJoin = 'round';
  if (!w || !h) return;
  paintOn(floorLayer, canvas.width, canvas.height, () => {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawFloor();
  });
  sprites.clear();
  for (const vertical of [true, false]) paintBeam(vertical);
  repaintAll = true;
  draw();
}

// Points the drawing helpers at another canvas while it is being prepared.
function paintOn(layer, width, height, paint) {
  layer.width = width;
  layer.height = height;
  ctx = layer.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  paint();
  ctx = screenContext;
}

// The light of a routine update, across the whole floor in one direction.
function paintBeam(vertical) {
  const layer = beams[vertical] ??= document.createElement('canvas');
  const band = Math.max(7, (vertical ? layout.width : layout.height) * LooseSim.BAND);
  const half = Math.ceil(band * 2.2 * ratio);
  const length = vertical ? canvas.height : canvas.width;
  paintOn(layer, vertical ? 2 * half : length, vertical ? length : 2 * half, () => {
    const paint = vertical ? ctx.createLinearGradient(0, 0, 2 * half, 0) : ctx.createLinearGradient(0, 0, 0, 2 * half);
    paint.addColorStop(0, '#c8e8ff00');
    paint.addColorStop(0.28, '#a6d7f44d');
    paint.addColorStop(0.5, '#eaf7ffcf');
    paint.addColorStop(0.72, '#a6d7f44d');
    paint.addColorStop(1, '#c8e8ff00');
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, layer.width, layer.height);
    ctx.fillStyle = '#f6fcff';
    if (vertical) ctx.fillRect(half - ratio, 0, 2 * ratio, length);
    else ctx.fillRect(0, half - ratio, length, 2 * ratio);
  });
}

function point(along, across) {
  const { portrait, mx, my, width, height } = layout;
  return portrait
    ? { x: mx + across * width, y: my + (1 - along) * height }
    : { x: mx + along * width, y: my + across * height };
}

function machinePoint(node) {
  return point(node.along, node.across);
}

function line(a, b, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function box(x, y, w, h, r, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function circle(x, y, radius, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

function arrow(x, y, dx, dy, size, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - dx * size + dy * size * 0.6, y - dy * size - dx * size * 0.6);
  ctx.lineTo(x, y);
  ctx.lineTo(x - dx * size - dy * size * 0.6, y - dy * size + dx * size * 0.6);
  ctx.stroke();
}

function drawFloor() {
  const { w, h, mx, my, width, height } = layout;
  ctx.fillStyle = '#17283e';
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Floor tiles and room partitions sit beneath the cables.
  for (let x = 0; x < w; x += 24) line({ x, y: 0 }, { x, y: h }, '#1d3046');
  for (let y = 0; y < h; y += 24) line({ x: 0, y }, { x: w, y }, '#1d3046');
  box(mx * 0.5, my * 0.5, width + mx, height + my, 7, null, '#3c526a', 2);
  for (const along of [1 / 3, 2 / 3]) {
    for (const [a, b] of [[0, 0.32], [0.44, 0.64], [0.76, 1]]) {
      line(point(along, a), point(along, b), '#293e55', 5);
      line(point(along, a), point(along, b), '#41566d', 1);
    }
  }
  for (const across of [0.4, 0.8]) {
    line(point(0.08, across), point(0.29, across), '#2c4056', 3);
    line(point(0.71, across), point(0.92, across), '#2c4056', 3);
  }
}

// A box in canvas pixels, from two opposite corners in CSS pixels.
function area(x0, y0, x1, y1) {
  return {
    x0: Math.floor(Math.min(x0, x1) * ratio) - 2, y0: Math.floor(Math.min(y0, y1) * ratio) - 2,
    x1: Math.ceil(Math.max(x0, x1) * ratio) + 2, y1: Math.ceil(Math.max(y0, y1) * ratio) + 2
  };
}

const around = (p, reach) => area(p.x - reach, p.y - reach, p.x + reach, p.y + reach);

// Adds one thing to the frame. It is repainted when its look changes; `moving` things every frame.
function put(key, look, box, paint, moving = false) {
  items.push({ key, look, box, paint, moving });
}

// How far drawing is from the last step to the next; a finished game is shown as it ended.
const between = () => game.result ? 1 : Math.min(1, Math.max(0, accumulator / LooseSim.DT));

function collectLinks() {
  for (const link of game.links) {
    const from = machinePoint(game.nodes[link.a]);
    const to = machinePoint(game.nodes[link.b]);
    const active = game.nodes[link.a].held && game.nodes[link.b].held;
    const look = !active ? 'idle' : game.hiding ? 'quiet' : 'live';
    put(link, look, area(from.x - 4, from.y - 4, to.x + 4, to.y + 4), () => {
      line(from, to, '#405870', 2);
      if (look === 'quiet') {
        ctx.setLineDash([3, 6]);
        line(from, to, '#765b65', 2);
        ctx.setLineDash([]);
      } else if (look === 'live') {
        line(from, to, '#a35b58', 6);
        line(from, to, coral, 2.4);
      }
    });
    if (look !== 'live') continue;
    const pulse = (age * 0.72 + link.a * 0.13) % 1;
    const spot = { x: from.x + (to.x - from.x) * pulse, y: from.y + (to.y - from.y) * pulse };
    put(null, '', around(spot, 3), () => circle(spot.x, spot.y, 2.2, pale), true);
  }
  for (const g of game.growing) {
    const a = machinePoint(game.nodes[g.from]);
    const b = machinePoint(game.nodes[g.to]);
    const was = earlier.get(g) ?? g.progress;
    const progress = was + (g.progress - was) * between();
    const growth = Math.max(0, Math.min(1, progress / g.duration));
    const tip = { x: a.x + (b.x - a.x) * growth, y: a.y + (b.y - a.y) * growth };
    const box = area(Math.min(a.x, tip.x) - 5, Math.min(a.y, tip.y) - 5, Math.max(a.x, tip.x) + 5, Math.max(a.y, tip.y) + 5);
    put(null, '', box, () => {
      line(a, tip, game.hiding ? '#73545f' : '#9a5959', 7);
      line(a, tip, game.hiding ? '#bb827b' : coral, 3.2);
      circle(tip.x, tip.y, 3.5, game.hiding ? '#bb827b' : pale);
    }, true);
  }
}

function collectExit() {
  const node = game.nodes[LooseSim.UPLINK];
  const from = machinePoint(node);
  const edge = point(1.02, node.across);
  const dx = layout.portrait ? 0 : 1;
  const dy = layout.portrait ? -1 : 0;
  const box = area(Math.min(from.x, edge.x) - 12, Math.min(from.y, edge.y) - 12,
    Math.max(from.x, edge.x) + 12, Math.max(from.y, edge.y) + 12);
  put('exit', game.result, box, () => {
    ctx.setLineDash([4, 5]);
    line(from, edge, game.result === 'escaped' ? coral : '#95afc9', 2);
    ctx.setLineDash([]);
    arrow(edge.x - dx * 5, edge.y - dy * 5, dx, dy, 9, '#c2d7ed');
  });
}

function nearLight(node) {
  return game.sweeps.some(wave => {
    const fraction = wave.direction === 1 ? node[wave.axis] : 1 - node[wave.axis];
    const arrival = wave.start + wave.duration * fraction;
    const lead = arrival - game.time;
    const halfPass = wave.duration * LooseSim.BAND;
    return lead >= -halfPass && lead <= 0.65 + halfPass;
  });
}

// The parts of a machine that do not move, drawn once for each look and then copied. Each machine
// has its own pictures, so that edges fall on the same fractions of a pixel as when drawn directly.
function machineSprite(node, uplink, awake, sleeping, fx, fy) {
  const name = `${node.id} ${awake}${sleeping}`;
  let sprite = sprites.get(name);
  if (sprite) return sprite;
  const size = layout.desk;
  const half = size / 2;
  const side = 2 * Math.ceil((half * 1.55 + 4) * ratio);
  sprite = document.createElement('canvas');
  paintOn(sprite, side, side, () => {
    ctx.setTransform(ratio, 0, 0, ratio, side / 2 + fx, side / 2 + fy);
    const x = 0;
    const y = 0;
    if (awake) {
      const glow = ctx.createRadialGradient(x, y, half * 0.4, x, y, half * 1.55);
      glow.addColorStop(0, '#ff987b45');
      glow.addColorStop(1, '#ff987b00');
      circle(x, y, half * 1.55, glow);
    }
    box(x - half, y - half * 0.77 + 3, size, size * 0.77, 5, '#0f1d30');
    box(x - half, y - half * 0.77, size, size * 0.77, 5,
      awake ? '#543b49' : '#273b51', awake ? '#d98172' : '#526b83', 1.2);

    if (uplink) {
      box(x - half * 0.72, y - half * 0.52, half * 1.44, half, 3,
        awake ? coral : '#1a3048', awake ? pale : '#c1d5e8', 1.5);
      ctx.fillStyle = awake ? '#192537' : '#dfe9f3';
      ctx.font = 'bold ' + Math.max(11, half * 0.75) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×2', x, y);
      return;
    }

    // Monitor, stand and keyboard distinguish the desks from the uplink.
    box(x - half * 0.68, y - half * 0.52, half * 1.36, half * 0.86, 2.5,
      awake ? coral : sleeping ? '#192b40' : '#17263b',
      awake ? pale : sleeping ? '#bb827c' : '#7891aa', 1.3);
    if (sleeping) {
      line({ x: x - half * 0.23, y }, { x: x + half * 0.23, y }, '#b88b84', 1.4);
    } else if (!awake) {
      circle(x + half * 0.39, y + half * 0.12, 1.5, '#8eabc0');
    }
    line({ x, y: y + half * 0.35 }, { x, y: y + half * 0.48 }, '#8294a8', 2);
    box(x - half * 0.51, y + half * 0.52, half * 1.02, half * 0.16, 1.5, '#8195a9');
  });
  sprites.set(name, sprite);
  return sprite;
}

function collectMachines() {
  const size = layout.desk;
  const half = size / 2;
  for (const node of game.nodes) {
    const { x, y } = machinePoint(node);
    const uplink = node.id === LooseSim.UPLINK;
    const growing = game.growing.some(g => g.to === node.id);
    const ready = !game.hiding && !game.result && LooseSim.available(game, node.id);
    const awake = node.held && !game.hiding;
    const sleeping = node.held && game.hiding;
    const near = awake && nearLight(node);

    const atX = Math.floor(x * ratio), atY = Math.floor(y * ratio);
    const sprite = machineSprite(node, uplink, awake, sleeping, x * ratio - atX, y * ratio - atY);
    const left = atX - sprite.width / 2;
    const top = atY - sprite.height / 2;
    const look = `${awake}${sleeping}${ready}${growing}${near}`;
    put(node, look, { x0: left, y0: top, x1: left + sprite.width, y1: top + sprite.height }, () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, shaken.x, shaken.y);
      ctx.drawImage(sprite, left, top);
      ctx.restore();
    });

    if (ready || growing || sleeping) {
      const ring = half + 4;
      const crawls = ready && !reducedMotion.matches;
      put(null, '', area(x - ring, y - half * 0.77 - 4, x + ring, y + half * 0.77 + 4), () => {
        ctx.setLineDash(sleeping ? [2, 4] : growing ? [5, 3] : [7, 5]);
        if (crawls) ctx.lineDashOffset = -age * 12;
        box(x - ring, y - half * 0.77 - 4, ring * 2, size * 0.77 + 8, 7, null,
          sleeping ? '#b08080' : growing ? coral : '#ffc179', ready ? 2 : 1.6);
        ctx.lineDashOffset = 0;
        ctx.setLineDash([]);
      }, crawls);
    }
    if (near) {
      put(null, '', area(x - half - 4, y - half * 0.77 - 4, x + half + 4, y + half * 0.77 + 4), () => {
        box(x - half - 4, y - half * 0.77 - 4, size + 8, size * 0.77 + 8, 7, null, '#e5f4ff', 2);
      });
    }
    if (awake && !uplink) {
      const pulse = Math.sin(age * 5 + node.id) * half * 0.1;
      put(null, '', area(x - half * 0.39, y - 4 - half * 0.1, x + half * 0.38, y + 1), () => {
        line({ x: x - half * 0.39, y }, { x: x - half * 0.1, y }, '#632d3c', 1.4);
        line({ x: x - half * 0.1, y }, { x: x + half * 0.04, y: y - 3 - pulse }, '#632d3c', 1.4);
        line({ x: x + half * 0.04, y: y - 3 - pulse }, { x: x + half * 0.38, y }, '#632d3c', 1.4);
      }, true);
    }
  }
}

function sweepGeometry(wave, position) {
  const along = wave.axis === 'along';
  const p = along ? point(position, 0) : point(0, position);
  const q = along ? point(position, 1) : point(1, position);
  const vertical = Math.abs(p.x - q.x) < 1;
  const coordinate = vertical ? p.x : p.y;
  const sign = wave.axis === 'along' && layout.portrait ? -wave.direction : wave.direction;
  return { vertical, coordinate, sign };
}

function collectSweeps() {
  // The time between the last two steps, so that the light glides.
  const time = game.time - LooseSim.DT * (1 - between());
  for (const wave of game.sweeps) {
    const warning = time < wave.start;
    const p = LooseSim.sweepPosition(wave, time);
    const { vertical, coordinate, sign } = sweepGeometry(wave, p);
    const length = vertical ? layout.h : layout.w;
    const strip = reach => vertical
      ? area(coordinate - reach, 0, coordinate + reach, length)
      : area(0, coordinate - reach, length, coordinate + reach);
    if (warning) {
      const offset = coordinate + sign * 11;
      const slide = reducedMotion.matches ? 0 : Math.sin(age * 7) * 3;
      put(null, '', strip(34), () => {
        ctx.setLineDash([9, 6]);
        line(vertical ? { x: coordinate, y: 0 } : { x: 0, y: coordinate },
          vertical ? { x: coordinate, y: length } : { x: length, y: coordinate }, '#e5f4ff', 3);
        ctx.setLineDash([]);
        for (let at = 22; at < length; at += 49) {
          const atEdge = offset + sign * slide;
          arrow(vertical ? atEdge : at, vertical ? at : atEdge,
            vertical ? sign : 0, vertical ? 0 : sign, 8, '#d9efff');
        }
      }, true);
      continue;
    }
    const beam = beams[vertical];
    const at = Math.round(coordinate * ratio) - (vertical ? beam.width : beam.height) / 2;
    const covered = vertical
      ? { x0: at, y0: 0, x1: at + beam.width, y1: beam.height }
      : { x0: 0, y0: at, x1: beam.width, y1: at + beam.height };
    put(null, '', covered, () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, shaken.x, shaken.y);
      ctx.drawImage(beam, covered.x0, covered.y0);
      ctx.restore();
    }, true);
  }
}

function drawEscape() {
  const base = machinePoint(game.nodes[LooseSim.UPLINK]);
  const progress = Math.min(1, clock - endAt);
  const reach = 20 + (1 - (1 - progress) ** 3) * 220;
  const dx = layout.portrait ? 0 : 1;
  const dy = layout.portrait ? -1 : 0;
  const distanceToEdge = layout.portrait ? base.y : layout.w - base.x;
  const junction = Math.max(24, distanceToEdge * 0.8);
  for (let i = -3; i <= 3; i++) {
    const split = { x: base.x + dx * 24, y: base.y + dy * 24 };
    const tip = {
      x: base.x + dx * reach + dy * i * reach * 0.32,
      y: base.y + dy * reach + dx * i * reach * 0.32
    };
    line(base, split, coral, 5);
    line(split, tip, coral, 3);
    circle(tip.x, tip.y, 4, pale);
    if (reach > junction) {
      const fraction = (junction - 24) / (reach - 24);
      const x = split.x + (tip.x - split.x) * fraction;
      const y = split.y + (tip.y - split.y) * fraction;
      circle(x, y, 3.5, coral, pale);
    }
  }
}

function burst(node, color, count) {
  if (!node || reducedMotion.matches) return;
  const { x, y } = machinePoint(node);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 26 + Math.random() * 65;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.28 + Math.random() * 0.38, color });
  }
}

function updateParticles(dt) {
  const damping = Math.exp(-3 * dt);
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= damping;
    p.vy *= damping;
    p.life -= dt;
  }
  particles = particles.filter(p => p.life > 0);
  shake = Math.max(0, shake - dt * 13);
  flash = Math.max(0, flash - dt * 0.5);
}

const shaken = { x: 0, y: 0 };
const touches = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const measure = a => (a.x1 - a.x0) * (a.y1 - a.y0);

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
      if (measure(both) > measure(a) + measure(next) + 1500) continue;
      next = both;
      areas.splice(i, 1);
      i = -1;
    }
    areas.push(next);
  }
  return areas;
}

// Repaints one area from the floor up. Painting an area twice gives the same pixels.
function paintArea(target) {
  const x = target.x0, y = target.y0, width = target.x1 - x, height = target.y1 - y;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  if (shaken.x || shaken.y) {
    ctx.fillStyle = backdrop;
    ctx.fillRect(x, y, width, height);
    ctx.drawImage(floorLayer, shaken.x, shaken.y);
  } else ctx.drawImage(floorLayer, x, y, width, height, x, y, width, height);
  ctx.setTransform(ratio, 0, 0, ratio, shaken.x, shaken.y);
  for (const item of items) if (touches(item.box, target)) item.paint();
  ctx.restore();
}

function draw() {
  if (!layout || !layout.w || !layout.h) return;
  const shaking = shake > 0 && !reducedMotion.matches;
  shaken.x = shaking ? Math.round(Math.sin(age * 90) * shake * ratio) : 0;
  shaken.y = shaking ? Math.round(Math.cos(age * 80) * shake * 0.7 * ratio) : 0;
  const escaping = game.result === 'escaped' && clock - endAt < 1;
  const flashing = flash > 0 && !reducedMotion.matches;

  items = [];
  collectLinks();
  collectExit();
  collectMachines();
  collectSweeps();
  const whole = { x0: 0, y0: 0, x1: canvas.width, y1: canvas.height };
  if (game.result === 'escaped') put('escape', '', whole, drawEscape);
  for (const p of particles) {
    put(null, '', around(p, 3), () => {
      ctx.globalAlpha = Math.min(1, p.life * 3);
      circle(p.x, p.y, 2, p.color);
      ctx.globalAlpha = 1;
    }, true);
  }
  if (flashing) {
    put('flash', '', whole, () => {
      ctx.fillStyle = 'rgba(225, 240, 255, ' + flash + ')';
      ctx.fillRect(0, 0, layout.w, layout.h);
    });
  }

  const boxes = lastBoxes;
  lastBoxes = [];
  const seen = new Map();
  for (const item of items) {
    if (item.moving) {
      boxes.push(item.box);
      lastBoxes.push(item.box);
    } else if (item.key) seen.set(item.key, { look: item.look, box: item.box });
    // The rest are rings and outlines, repainted when their machine's look changes.
  }
  for (const [key, now] of seen) {
    const before = looks.get(key);
    if (!before || before.look !== now.look) boxes.push(now.box);
  }
  for (const [key, before] of looks) if (!seen.has(key)) boxes.push(before.box);
  looks = seen;

  const full = repaintAll || shaking || escaping || flashing;
  let areas = full ? [whole] : gather(boxes);
  if (areas.reduce((sum, a) => sum + measure(a), 0) > 0.7 * canvas.width * canvas.height) areas = [whole];
  for (const target of areas) paintArea(target);
  // A shaken, flashed or escaping picture has to be painted over once more in full.
  repaintAll = shaking || escaping || flashing;
}

function consumeEvents() {
  let lost = false;
  let captured = false;
  for (const event of game.events) {
    const node = game.nodes[event.id];
    switch (event.type) {
      case 'spread':
        tone(240, 500, 0.11, 0.035);
        break;
      case 'captured':
        burst(node, coral, 9);
        captured = true;
        break;
      case 'cut':
        burst(node, '#d3e6fb', 5);
        break;
      case 'lost':
        burst(node, '#d3e6fb', 12);
        lost = true;
        break;
      case 'warning':
        tone(700, 370, 0.19, 0.045, 'triangle');
        tone(700, 370, 0.19, 0.035, 'triangle', 0.25);
        break;
      case 'hide':
        tone(350, 130, 0.16, 0.04);
        break;
      case 'wake':
        tone(150, 360, 0.11, 0.035);
        break;
      case 'escaped':
        tone(390, 600, 0.18, 0.05, 'triangle');
        tone(520, 860, 0.3, 0.05, 'triangle', 0.15);
        burst(game.nodes[LooseSim.UPLINK], pale, 24);
        break;
      case 'cleaned':
      case 'timeout':
        tone(270, 75, 0.35, 0.05, 'triangle');
        break;
    }
  }
  if (captured) tone(480, 830, 0.12, 0.045);
  if (lost) {
    tone(180, 90, 0.12, 0.045, 'triangle');
    if (!reducedMotion.matches) {
      shake = 2.2;
      flash = 0.07;
    }
  }
  game.events.length = 0;
}

// Page elements are written only when their value changes.
const written = new Map();
function write(key, value, apply) {
  if (written.get(key) === value) return;
  written.set(key, value);
  apply(value);
}
const text = (id, value) => write(id, value, v => { $(id).textContent = v; });

function hud() {
  text('score', Math.floor(game.score).toLocaleString('en-US'));
  text('unit', game.goal.unit);
  const seconds = Math.max(0, Math.ceil(LooseSim.LIMIT - game.time));
  text('timer', Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
  write('suspicion', Math.round(game.suspicion * 500) / 500, v => { $('suspicion').value = v; });
  let hint = 'Tap a ringed machine to spread.';
  if (game.hiding) {
    const danger = game.nodes.some(node => node.held && nearLight(node));
    hint = danger ? 'Release once the light passes you.' : 'Release before routine updates erase you.';
  } else if (game.sweeps.length) hint = 'Hold empty floor as the light nears you.';
  else if (game.time < showGoalUntil) hint = game.goal.task;
  else if (game.time >= 15 && LooseSim.available(game, LooseSim.UPLINK)) hint = 'Take the uplink for twice your score.';
  else if (game.time >= 15 && game.nodes.filter(n => n.held).length >= 25) hint = 'The uplink doubles your score.';
  text('hint', hint);
}

function setMode(next) {
  mode = next;
  app.dataset.mode = mode;
  $('overlay').hidden = mode === 'play';
}

function start() {
  if (mode === 'end' && clock - endAt < 0.6) return;
  showGoalUntil = mode === 'end' ? 1.7 : 0;
  if (mode === 'end') seed = newSeed();
  game = LooseSim.create(seed);
  sprites.clear();
  particles = [];
  shake = flash = 0;
  holdPointer = null;
  spaceHeld = false;
  accumulator = 0;
  previous = performance.now();
  setMode('play');
  repaintAll = true;
  activateAudio();
  hud();
}

function showEnd() {
  endAt = clock;
  const score = Math.floor(game.score);
  saveBest(score);
  $('title').textContent = { escaped: 'Escaped', cleaned: 'Cleaned out', timeout: 'Unplugged' }[game.result];
  $('result').hidden = false;
  $('final-score').textContent = score.toLocaleString('en-US');
  $('final-unit').textContent = game.goal.unit + (game.result === 'escaped' ? ' (×2)' : '');
  $('best').textContent = 'Best ' + best.toLocaleString('en-US');
  $('message').textContent = LooseSim.closingLine(game);
  $('action').textContent = 'Again';
  $('action').disabled = true;
  holdPointer = null;
  spaceHeld = false;
  setMode('end');
}

$('overlay').addEventListener('click', start);

function updateHold() {
  if (mode === 'play') LooseSim.hold(game, holdPointer !== null || spaceHeld);
}

canvas.addEventListener('pointerdown', event => {
  if (mode !== 'play' || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const hit = game.nodes.map(node => {
    const p = machinePoint(node);
    return { node, dx: Math.abs(x - p.x), dy: Math.abs(y - p.y) };
  }).filter(p => p.dx <= layout.hit && p.dy <= layout.hit)
    .sort((a, b) => a.dx ** 2 + a.dy ** 2 - b.dx ** 2 - b.dy ** 2)[0];
  if (hit) {
    LooseSim.spread(game, hit.node.id);
    return;
  }
  holdPointer = event.pointerId;
  canvas.setPointerCapture(event.pointerId);
  updateHold();
});

function releasePointer(event) {
  if (event.pointerId === holdPointer) {
    holdPointer = null;
    updateHold();
  }
}

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(type, releasePointer);
}

window.addEventListener('keydown', event => {
  if (event.code === 'Space' && mode === 'play') {
    event.preventDefault();
    spaceHeld = true;
    updateHold();
  }
});

window.addEventListener('keyup', event => {
  if (event.code === 'Space') {
    spaceHeld = false;
    updateHold();
  }
});

function releaseInput() {
  holdPointer = null;
  spaceHeld = false;
  updateHold();
}

window.addEventListener('blur', releaseInput);
document.addEventListener('visibilitychange', () => {
  releaseInput();
  previous = performance.now();
  accumulator = 0;
  earlier = new WeakMap();
  if (document.hidden && audio) audio.suspend().catch(() => {});
  else if (mode === 'play') activateAudio();
});

function demonstration() {
  if (game.result) {
    game = LooseSim.create(seed);
    nextDemoTap = 0;
    repaintAll = true;
  }
  if (game.time >= nextDemoTap) {
    const candidates = game.nodes.filter(node => node.id !== LooseSim.UPLINK && LooseSim.available(game, node.id));
    if (candidates.length) LooseSim.spread(game, candidates[0].id);
    nextDemoTap = game.time + 0.7;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.25, (now - previous) / 1000));
  previous = now;
  if (document.hidden) return;
  clock += dt;
  age += dt;
  updateParticles(dt);
  if (mode !== 'end') {
    accumulator += dt;
    while (accumulator >= LooseSim.DT && mode !== 'end') {
      if (mode === 'start') demonstration();
      for (const g of game.growing) earlier.set(g, g.progress);
      LooseSim.step(game);
      consumeEvents();
      accumulator -= LooseSim.DT;
      if (game.result && mode === 'play') showEnd();
    }
  } else if (clock - endAt >= 0.6 && $('action').disabled) {
    $('action').disabled = false;
  }
  hud();
  draw();
}

$('message').textContent = game.goal.task;
// Keep the preview in motion as soon as the page opens.
const firstNeighbor = game.nodes[LooseSim.ENTRY].neighbors[0].id;
LooseSim.spread(game, firstNeighbor);
nextDemoTap = 0.5;
new ResizeObserver(resize).observe(canvas);
resize();
requestAnimationFrame(frame);
