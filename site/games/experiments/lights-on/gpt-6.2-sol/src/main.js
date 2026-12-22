(function () {
  'use strict';
  const S = window.LightsOn;
  const byId = id => document.getElementById(id);
  const canvas = byId('floor');
  const g = canvas.getContext('2d');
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

  function drawFloor() {
    g.fillStyle = '#29251c';
    g.fillRect(0, 0, w, h);
    const tile = Math.max(20, 32 * unit);
    g.lineWidth = 1;
    g.strokeStyle = '#373126';
    g.beginPath();
    for (let x = tile; x < w; x += tile) { g.moveTo(x, 0); g.lineTo(x, h); }
    for (let y = tile; y < h; y += tile) { g.moveTo(0, y); g.lineTo(w, y); }
    g.stroke();

    const glow = screen(state.light.x, state.light.y);
    const radius = S.LIGHT_RADIUS * Math.max(sx, sy) * 1.35;
    const warm = g.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius);
    warm.addColorStop(0, '#d7a64e70');
    warm.addColorStop(.55, '#deb76535');
    warm.addColorStop(1, '#d7a64e00');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, h);

    for (const m of state.machines) {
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
    const spin = broken || motion.matches ? 0 : visualTime * (2 + m.health / 30);
    g.save();
    g.translate(0, 4);
    g.rotate(spin);
    circle(0, 0, 12, '#181712', '#86734b', 2);
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 2);
      roundRect(-2, -11, 5, 9, 1, broken ? '#59443a' : '#c4a35c');
    }
    circle(0, 0, 4, '#958060');
    g.restore();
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

  function drawRobot(r, reveal) {
    const p = screen(r.x, r.y);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(portrait ? Math.PI / 2 - r.angle : r.angle);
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

    if (reveal && r.bad) {
      circle(p.x, p.y, 19 * unit, null, '#ff7159', 3 * unit);
      const q = { x: p.x, y: p.y - 20 * unit };
      circle(q.x, q.y, 9 * unit, '#e34e3a', '#fff2d6', 1);
      g.font = `900 ${Math.max(12, 14 * unit)}px system-ui`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.fillText('!', q.x, q.y);
      g.textBaseline = 'alphabetic';
    }
  }

  function drawShade() {
    const p = screen(state.light.x, state.light.y);
    // The logical circle is transformed with the same axes as the field.
    g.save();
    g.translate(p.x, p.y);
    g.scale(sx, sy);
    const radius = S.LIGHT_RADIUS;
    const shade = g.createRadialGradient(0, 0, radius * .57, 0, 0, radius * 1.16);
    shade.addColorStop(0, '#0b090600');
    shade.addColorStop(.68, '#0b090611');
    shade.addColorStop(1, '#0b0906a5');
    g.fillStyle = shade;
    g.fillRect(-p.x / sx - 3, -p.y / sy - 3, w / sx + 6, h / sy + 6);
    g.restore();
    g.save();
    g.translate(p.x, p.y);
    g.scale(sx, sy);
    g.beginPath(); g.arc(0, 0, radius, 0, tau);
    g.strokeStyle = '#f7d98538'; g.lineWidth = 1.3; g.stroke();
    g.restore();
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

  function drawEffects() {
    for (const scrap of scraps) {
      const p = screen(scrap.x, scrap.y);
      g.globalAlpha = Math.min(1, scrap.life);
      roundRect(p.x - 10 * unit, p.y - 7 * unit, 20 * unit, 14 * unit, 2 * unit, '#13120f', '#766c5b');
      roundRect(p.x + 12 * unit, p.y + 5 * unit, 10 * unit, 10 * unit, 2 * unit, '#9a6d39', '#e6b877');
      g.globalAlpha = 1;
    }
    if (!motion.matches) {
      for (const pulse of pulses) {
        const p = screen(pulse.x, pulse.y);
        const age = 1 - pulse.life / .22;
        g.globalAlpha = (1 - age) * .85;
        circle(p.x, p.y, (9 + age * 29) * unit, null, pulse.color, 3 * unit);
      }
      g.globalAlpha = 1;
    }
    for (const p of particles) {
      const q = screen(p.x, p.y);
      g.globalAlpha = Math.min(1, p.life / p.max);
      if (p.text) {
        g.fillStyle = p.color;
        g.font = `800 ${Math.max(11, 12 * unit)}px system-ui`;
        g.textAlign = 'center';
        g.fillText(p.text, q.x, q.y);
      } else {
        circle(q.x, q.y, p.radius * unit, p.color);
      }
    }
    g.globalAlpha = 1;
  }

  function draw() {
    if (!w || !h) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#211d16';
    g.fillRect(0, 0, w, h);
    g.save();
    if (shake > 0 && !motion.matches) {
      g.translate(Math.sin(visualTime * 103) * shake, Math.cos(visualTime * 91) * shake);
    }
    drawFloor();
    for (const m of state.machines) drawMachine(m);
    const reveal = phase === 'reveal' || phase === 'end';
    for (const r of state.robots) drawRobot(r, reveal);
    if (!reveal) drawShade();
    for (const m of state.machines) drawHealth(m);
    drawEffects();
    g.restore();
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
      if (!p.text) { p.vx *= .97; p.vy *= .97; }
    }
    particles = particles.filter(p => p.life > 0);
    for (const scrap of scraps) scrap.life -= dt;
    scraps = scraps.filter(s => s.life > 0);
    for (const pulse of pulses) pulse.life -= dt;
    pulses = pulses.filter(p => p.life > 0);
    shake = Math.max(0, shake - dt * 19);
    feedbackTime = Math.max(0, feedbackTime - dt);
    if (!feedbackTime) feedback.classList.remove('visible');
  }

  function refreshHud() {
    const time = phase === 'start' ? 0 : state.time;
    const remain = Math.max(0, Math.ceil(S.DAWN - time));
    byId('score').textContent = cash(phase === 'start' ? 0 : state.money);
    byId('clock').textContent = Math.floor(remain / 60) + ':' + String(remain % 60).padStart(2, '0');
    byId('time-bar').style.width = (remain / S.DAWN * 100) + '%';
    const broken = phase === 'start' ? 0 : state.machines.filter(m => !m.health).length;
    byId('breaks').setAttribute('aria-label', broken + ' of 3 machines broken');
    [...byId('breaks').children].forEach((el, i) => el.classList.toggle('broken', i < broken));
    const remaining = Math.max(0, state.orderReady - state.time);
    orderButton.disabled = phase !== 'play' || remaining > 0;
    byId('order-detail').textContent = remaining && phase === 'play' ? Math.ceil(remaining) + 's' : cash(S.ORDER_COST);
    byId('order-progress').style.width = (1 - remaining / S.ORDER_COOLDOWN) * 100 + '%';
    let hint = '';
    if (phase === 'play' && !feedbackTime) {
      if (time < 5) hint = 'Follow the sparks.';
      else if (time < 12 && !state.caught) hint = 'Zap the robot leaving the machine.';
      else if (time < 15) hint = 'Each delivery earns $10.';
      else if (time < 22) hint = 'More robots, more money.';
    } else if (phase === 'reveal') hint = 'The lights are on.';
    byId('hint').textContent = hint;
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
        S.step(state);
        handleEvents();
        accumulator -= S.DT;
        if (phase === 'play' && state.result) { reveal(); break; }
      }
    } else if (phase === 'reveal' && phaseTime >= 1.5) showEnd();
    else if (phase === 'end' && phaseTime >= .6) action.disabled = false;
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
