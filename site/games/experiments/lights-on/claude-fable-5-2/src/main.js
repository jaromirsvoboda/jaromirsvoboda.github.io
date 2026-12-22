/* Lights On: drawing, input and sound. The rules live in sim.js. */
(function () {
  'use strict';
  var L = window.LightsOn, C = L.C;
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('floor'), ctx = canvas.getContext('2d', { alpha: false }), elFlash = $('flash');
  var elScore = $('score'), elClock = $('clock'), elNight = $('night-fill'), elHint = $('hint'), elOrder = $('order'),
    elOrderCd = elOrder.querySelector('.cd'), elTitle = $('title'), elEnd = $('end'), elMute = $('mute'), elBreakers = $('breakers').children;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2;

  /* ---------- state ---------- */
  var sim = L.create(1, { demo: true });
  var phase = 'title';           // title, play, reveal, end
  var phaseT = 0, endShownAt = 0, clock = 0, acc = 0, last = 0, paused = false;
  var light = { x: C.W / 2, y: C.H / 2, tx: C.W / 2, ty: C.H / 2, pulse: 0 };
  var lastInput = -10, usedTouch = false;
  var parts = [], floats = [], rings = [], husks = [], bolts = [];
  var angles = {}, born = {};
  var at = {}, frameDt = 0;      // where each robot was one step ago and where it is drawn now
  var shake = 0, flash = 0, flashColor = '255,255,255', dark = 0.9, shownMoney = 0;
  var best = 0, seedBase = (Date.now() % 100000) + 1, runs = 0;
  var hints = {}, hintUntil = 0, hintKey = '', orderUnlocked = false;
  var m = /[?&]seed=(\d+)/.exec(location.search);
  try { best = Number(localStorage.getItem('lights-on-best-claude-fable-5-2')) || 0; } catch (e) { best = 0; }

  /* ---------- layout: the 90 x 150 floor is drawn upright on a tall screen and on its side on a wide one ---------- */
  var V = { w: 0, h: 0, dpr: 1, land: false, sc: 1, ox: 0, oy: 0 };
  function layout() {
    var cs = getComputedStyle($('safe'));
    var st = parseFloat(cs.paddingTop) || 0, sr = parseFloat(cs.paddingRight) || 0, sb = parseFloat(cs.paddingBottom) || 0, sl = parseFloat(cs.paddingLeft) || 0;
    V.w = window.innerWidth; V.h = window.innerHeight; V.dpr = Math.min(2, window.devicePixelRatio || 1);
    var short = V.h < 520;
    document.body.classList.toggle('short', short);
    canvas.width = Math.round(V.w * V.dpr); canvas.height = Math.round(V.h * V.dpr);
    var x = 6 + sl, y = 52 + st, w = V.w - 12 - sl - sr, h = V.h - y - sb - (short ? 6 : 86);
    V.land = w > h;
    var wd = V.land ? C.H : C.W, hd = V.land ? C.W : C.H;
    V.sc = Math.min(w / wd, h / hd);
    V.ox = x + (w - wd * V.sc) / 2; V.oy = y + (h - hd * V.sc) / 2;
    // on a short, wide screen the order button sits to the right of the floor
    if (short) V.ox = Math.max(x, Math.min(V.ox, V.w - sr - 140 - wd * V.sc));
    resetPaint();
  }
  function SX(x, y) { return V.ox + (V.land ? y : x) * V.sc; }
  function SY(x, y) { return V.oy + (V.land ? x : y) * V.sc; }
  function toWorld(px, py) {
    var a = (px - V.ox) / V.sc, b = (py - V.oy) / V.sc;
    return V.land ? { x: b, y: a } : { x: a, y: b };
  }
  function screenAngle(hx, hy) { return V.land ? Math.atan2(hx, hy) : Math.atan2(hy, hx); }

  /* ---------- sound: a few synthesised blips, started by the first tap ---------- */
  var ac = null, master = null, muted = false, noiseBuf = null, lastTick = 0, lastCrackle = 0;
  function audioStart() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.7; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function tone(type, f0, f1, dur, gain, delay) {
    if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, gain, freq, kind, delay) {
    if (!ac || muted) return;
    var t = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = kind || 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.3, dur + 0.02);
  }
  var sfx = {
    tick: function () { if (clock - lastTick < 0.07) return; lastTick = clock; tone('sine', 900 + Math.random() * 500, 1400, 0.05, 0.035); },
    crackle: function (k) { if (clock - lastCrackle < 0.075) return; lastCrackle = clock; noise(0.05, 0.05 + 0.07 * k, 3000 + Math.random() * 3000); },
    caught: function () { tone('triangle', 1500, 900, 0.12, 0.12); },
    zapBad: function () { noise(0.16, 0.3, 1800); tone('sawtooth', 1600, 140, 0.2, 0.2); tone('square', 660, 660, 0.09, 0.12, 0.12); tone('square', 990, 990, 0.16, 0.12, 0.2); },
    zapGood: function () { noise(0.1, 0.2, 900, 'lowpass'); tone('square', 240, 90, 0.42, 0.2); tone('sine', 180, 60, 0.5, 0.2, 0.05); },
    miss: function () { noise(0.04, 0.08, 5000); },
    boom: function () { noise(0.7, 0.55, 420, 'lowpass'); tone('sine', 90, 30, 0.7, 0.5); },
    order: function () { tone('square', 440, 440, 0.06, 0.1); tone('square', 660, 660, 0.09, 0.1, 0.07); },
    start: function () { tone('triangle', 330, 660, 0.18, 0.16); noise(0.25, 0.12, 300, 'lowpass'); },
    reveal: function (i) { tone('square', 300 - i * 12, 200, 0.12, 0.13, 0); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone('triangle', f, f, 0.5, 0.16, i * 0.12); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone('sawtooth', f, f * 0.97, 0.4, 0.1, i * 0.16); }); noise(0.9, 0.2, 200, 'lowpass'); }
  };

  /* ---------- small helpers ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function burst(x, y, n, speed, life, color, size, drag) {
    for (var i = 0; i < n && parts.length < 500; i++) {
      var a = Math.random() * TAU, v = speed * (0.3 + Math.random());
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.5 + Math.random() * 0.7), max: life, color: color, size: size * (0.6 + Math.random() * 0.8), drag: drag == null ? 3 : drag, top: true });
    }
  }
  function floatText(x, y, text, color, big) { floats.push({ x: x, y: y, text: text, color: color, life: 1.3, big: big }); }
  function ring(x, y, r0, r1, life, color, w) { rings.push({ x: x, y: y, r0: r0, r1: r1, life: life, max: life, color: color, w: w || 2 }); }
  function kick(amount, color) { if (calm) return; shake = Math.max(shake, amount); if (color) { flash = 1; flashColor = color; } }
  function bump(cls) { elScore.classList.remove('pop', 'drop'); void elScore.offsetWidth; elScore.classList.add(cls); }

  function say(key, text, secs, force) {
    if (!force && hints[key]) return;
    hints[key] = (hints[key] || 0) + 1;
    hintKey = key; elHint.textContent = text; elHint.classList.add('show'); hintUntil = clock + secs;
  }
  function hush(key) { if (!key || hintKey === key) { elHint.classList.remove('show'); hintKey = ''; } }

  /* ---------- things that happen in the simulation ---------- */
  function handle(ev) {
    var i;
    switch (ev.type) {
      case 'deliver':
        if (phase !== 'title') sfx.tick();
        parts.push({ x: ev.rx, y: ev.ry, vx: (ev.x - ev.rx) * 2.2, vy: (ev.y - ev.ry) * 2.2, life: 0.3, max: 0.3, color: '216,168,96', size: 1.5, drag: 0, top: false, box: true });
        rings.push({ x: ev.x, y: ev.y, r0: 3, r1: 8, life: 0.35, max: 0.35, color: '255,200,110', w: 1.5, dim: true });
        break;
      case 'caught':
        sfx.caught(); ring(ev.x, ev.y, 2, 7, 0.3, '255,240,200', 1.5);
        break;
      case 'zapBad':
        sfx.zapBad(); kick(7, '255,214,140'); light.pulse = 1;
        burst(ev.x, ev.y, 34, 46, 0.7, '255,120,60', 1.5); burst(ev.x, ev.y, 16, 70, 0.4, '255,240,190', 1.1);
        ring(ev.x, ev.y, 2, 16, 0.4, '255,220,150', 3); ring(ev.x, ev.y, 1, 9, 0.25, '255,90,60', 4);
        bolts.push({ x: ev.x, y: ev.y, life: 0.16, seed: Math.random() * 99 });
        husks.push({ x: ev.x, y: ev.y, a: Math.atan2(ev.hy, ev.hx), hx: ev.hx, hy: ev.hy, bad: true, t: clock, life: 0.55 });
        floatText(ev.x, ev.y - 6, '+' + money(ev.amount), '255,214,120', true); bump('pop');
        if (!hints.rule) say('rule', 'They only behave while the light is on them.', 4.5); else hush('tap');
        break;
      case 'zapGood':
        sfx.zapGood(); kick(4, '120,150,200');
        burst(ev.x, ev.y, 14, 18, 0.8, '170,190,215', 1.4, 2); ring(ev.x, ev.y, 2, 11, 0.5, '150,175,210', 2);
        bolts.push({ x: ev.x, y: ev.y, life: 0.16, seed: Math.random() * 99 });
        husks.push({ x: ev.x, y: ev.y, a: 0, hx: ev.hx, hy: ev.hy, bad: false, t: clock, life: 1e9, bx: ev.x + rnd(-4, 4), by: ev.y + rnd(3, 5) });
        floatText(ev.x, ev.y - 6, '-' + money(-ev.amount), '255,120,100', true); bump('drop');
        say('honest', 'That one was honest.', 2.6, (hints.honest || 0) < 3);
        break;
      case 'miss':
        sfx.miss(); ring(ev.x, ev.y, 1, 5, 0.25, '255,230,180', 1.5);
        break;
      case 'break':
        sfx.boom(); kick(16, '255,90,50');
        burst(ev.x, ev.y, 60, 60, 1.1, '255,130,50', 2.2); burst(ev.x, ev.y, 30, 26, 1.6, '90,80,72', 3, 1.2);
        ring(ev.x, ev.y, 4, 30, 0.6, '255,120,60', 5);
        floatText(ev.x, ev.y - 9, '-' + money(-ev.amount), '255,120,100', true); bump('drop');
        for (i = 0; i < 3; i++) elBreakers[i].classList.toggle('on', i < sim.broken);
        if (sim.broken < C.BREAKS) say('break', 'Three broken machines stop the factory.', 3.5);
        break;
      case 'arrive':
        born[ev.id] = clock;
        if (phase === 'play' && sim.t > 1) ring(ev.x, clamp(ev.y, 2, C.H - 2), 2, 9, 0.5, '255,220,160', 2);
        break;
      case 'order':
        sfx.order();
        break;
      case 'end':
        phase = 'reveal'; phaseT = 0; hush(); touch = null; elOrder.classList.add('locked');
        if (ev.win) sfx.win(); else sfx.lose();
        break;
    }
  }

  /* ---------- hints: one short sentence at a time, each tied to what is on screen ---------- */
  function teach() {
    if (phase !== 'play') return;
    var attacked = false, caughtOne = false, i;
    for (i = 0; i < sim.machines.length; i++) if (sim.machines[i].att > 0) attacked = true;
    if (sim.firstBadZap < 0) {
      for (i = 0; i < sim.robots.length; i++) {
        var r = sim.robots[i];
        if (r.sab && (r.mode === 'freeze' || r.mode === 'back') && Math.hypot(r.x - light.x, r.y - light.y) < C.LIGHT_R) caughtOne = true;
      }
      if (caughtOne) say('tap', usedTouch ? 'Caught off its route. Tap it.' : 'Caught off its route. Click it.', 6, hintKey !== 'tap');
      else if (attacked) say('sparks', usedTouch ? 'Sparks. Drag the light onto them.' : 'Sparks. Move the light onto them.', 8, hintKey !== 'sparks' && hintKey !== 'tap');
      else if (hintKey === 'tap') hush('tap');
    }
    if (!orderUnlocked && (sim.t >= C.STAGE || (sim.firstBadZap >= 0 && sim.t > sim.firstBadZap + 5))) {
      orderUnlocked = true; elOrder.classList.remove('locked'); elOrder.classList.add('nudge');
      say('order', 'More robots earn more. Some will be bad.', 5);
    }
    if (sim.t > 132 && !hints.dawn && !hintKey) say('dawn', 'Nearly dawn.', 3);
    if (hintKey && clock > hintUntil) hush(hintKey);
  }

  /* ---------- run control ---------- */
  function startRun() {
    audioStart(); sfx.start();
    runs++;
    sim = L.create(m ? Number(m[1]) + runs - 1 : seedBase + runs * 7919);
    phase = 'play'; phaseT = 0; acc = 0; at = {}; bgKey = -1;
    parts.length = floats.length = rings.length = husks.length = bolts.length = 0;
    angles = {}; born = {}; hints = {}; hintKey = ''; orderUnlocked = false; shownMoney = 0; dark = 0.9;
    elHint.classList.remove('show');
    elTitle.classList.add('gone'); elEnd.hidden = true;
    elOrder.classList.add('locked'); elOrder.classList.remove('nudge', 'ready', 'cooling');
    for (var i = 0; i < 3; i++) elBreakers[i].classList.remove('on');
    L.setLight(sim, light.x, light.y);
    if (!calm) { flash = 0.6; flashColor = '255,200,120'; }
  }

  function endLine(s) {
    var o = s.over, n;
    if (o.win && o.badLeft === 0) return 'Every saboteur caught, by watching the whole floor yourself. That is hard to scale.';
    if (o.win) { n = o.badLeft; return 'Dawn, with ' + n + (n === 1 ? ' saboteur' : ' saboteurs') + ' still on the floor. Passing while watched is not proof of being safe.'; }
    if (s.zappedBad === 0) return 'Everything looked fine wherever the light was. Testing an AI has the same catch.';
    if (s.zappedGood >= 3 && s.zappedGood >= s.zappedBad / 2) return 'You zapped ' + s.zappedGood + ' honest robots. Behaviour alone rarely proves intent, in robots or in AI models.';
    if (s.ordered >= 6) return 'You ordered ' + s.ordered + ' more robots than you could watch. AI labs feel that pull too.';
    return 'Some AI models have been seen acting differently when they can tell they are being tested. So did these robots.';
  }

  function showEnd() {
    var o = sim.over, isBest = o.score > best;
    if (isBest) { best = o.score; try { localStorage.setItem('lights-on-best-claude-fable-5-2', String(best)); } catch (e) { /* private mode */ } }
    phase = 'end'; endShownAt = performance.now();
    elEnd.className = o.win ? 'win' : 'lose';
    $('end-title').textContent = o.win ? 'Dawn' : 'Factory stopped';
    $('end-score').textContent = money(o.score);
    $('end-best').textContent = isBest && o.score > 0 ? 'New best' : 'Best ' + money(best);
    $('end-best').className = isBest && o.score > 0 ? 'new' : '';
    $('end-line').textContent = endLine(sim);
    $('again').textContent = usedTouch ? 'Tap to play again' : 'Click to play again';
    elEnd.hidden = false; elOrder.classList.add('locked');
  }

  /* ---------- input ---------- */
  var touch = null;
  function pointerPos(e) { return { px: e.clientX, py: e.clientY }; }   // the canvas fills the window; its shake must not move the aim
  function aim(p) {
    var w = toWorld(p.px, p.py);
    light.tx = clamp(w.x, 0, C.W); light.ty = clamp(w.y, 0, C.H); lastInput = clock;
    return w;
  }
  function tryZap(w) {
    if (phase !== 'play') return;
    L.zap(sim, w.x, w.y);
    drain();
  }
  function tapAnywhere() {
    if (phase === 'title') { startRun(); return true; }
    if (phase === 'end') { if (performance.now() - endShownAt > 600) startRun(); return true; }
    return phase === 'reveal';
  }
  canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    audioStart();
    var isTouch = e.pointerType !== 'mouse';
    usedTouch = isTouch;
    if (phase !== 'play') {
      if (phase === 'title') aim(pointerPos(e));
      if (phase === 'title' && isTouch) { light.x = light.tx; light.y = light.ty; }
      tapAnywhere(); return;
    }
    var p = pointerPos(e), before = { x: light.x, y: light.y }, w;
    if (isTouch && touch) {       // a second finger zaps while the first holds the light
      w = toWorld(p.px, p.py);
      if (Math.hypot(w.x - light.x, w.y - light.y) < C.LIGHT_R * 1.05) tryZap(w);
      return;
    }
    w = aim(p);
    if (!isTouch) { light.x = light.tx; light.y = light.ty; L.setLight(sim, light.x, light.y); tryZap(w); return; }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    // A finger first brings the light; a tap inside the light zaps.
    touch = { id: e.pointerId, px: p.px, py: p.py, t: performance.now(), moved: 0, lit: Math.hypot(w.x - before.x, w.y - before.y) < C.LIGHT_R * 1.05 };
  }, { passive: false });
  canvas.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { usedTouch = false; aim(pointerPos(e)); return; }
    if (!touch || e.pointerId !== touch.id) return;
    e.preventDefault();
    var p = pointerPos(e);
    touch.moved = Math.max(touch.moved, Math.hypot(p.px - touch.px, p.py - touch.py));
    aim(p);
  }, { passive: false });
  function touchEnd(e) {
    if (!touch || e.pointerId !== touch.id) return;
    var quick = performance.now() - touch.t < 320 && touch.moved < 14, t = touch;
    touch = null;
    if (quick && t.lit && e.type === 'pointerup') tryZap(toWorld(t.px, t.py));
  }
  canvas.addEventListener('pointerup', touchEnd);
  canvas.addEventListener('pointercancel', touchEnd);
  ['title', 'end'].forEach(function (id) { $(id).addEventListener('pointerdown', function (e) { e.preventDefault(); }); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });

  function orderNow(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    audioStart();
    if (phase !== 'play') { tapAnywhere(); return; }
    if (!orderUnlocked) return;
    if (L.order(sim)) {
      drain();
      elOrder.classList.add('hit'); elOrder.classList.remove('nudge');
      setTimeout(function () { elOrder.classList.remove('hit'); }, 110);
    }
  }
  elOrder.addEventListener('pointerdown', orderNow);
  elOrder.addEventListener('click', function (e) { e.preventDefault(); });
  elMute.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  elMute.addEventListener('click', function () {
    muted = !muted; elMute.setAttribute('aria-pressed', String(muted)); elMute.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
    audioStart(); if (master) master.gain.value = muted ? 0 : 0.7;
    elMute.blur();
  });
  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    if (e.key === 'm' || e.key === 'M') { elMute.click(); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault(); audioStart();
      if (phase === 'play') orderNow(null); else tapAnywhere();
    }
  });
  document.addEventListener('visibilitychange', function () {
    paused = document.hidden; last = 0;
    if (ac) { if (paused) ac.suspend(); else ac.resume(); }
  });
  window.addEventListener('resize', layout);
  window.addEventListener('orientationchange', layout);

  /* ---------- update ---------- */
  function drain() { for (var i = 0; i < sim.events.length; i++) handle(sim.events[i]); sim.events.length = 0; }

  function demoLight(dt) {
    if (clock - lastInput < 2.5) return;
    var gx = C.W / 2 + Math.sin(clock * 0.5) * 30, gy = C.H / 2 + Math.sin(clock * 0.31 + 1) * 55, hot = null;
    for (var i = 0; i < sim.machines.length; i++) if (sim.machines[i].attT > 1.4) hot = sim.machines[i];
    if (hot) { gx = hot.x; gy = hot.y; }
    var dx = gx - light.tx, dy = gy - light.ty, d = Math.hypot(dx, dy), st = (hot ? 60 : 26) * dt;
    if (d > st) { light.tx += dx / d * st; light.ty += dy / d * st; } else { light.tx = gx; light.ty = gy; }
  }

  function update(dt) {
    clock += dt; phaseT += dt;
    if (phase === 'title') demoLight(dt);
    var k = 1 - Math.exp(-dt * (touch || !usedTouch ? 40 : 22));
    light.x += (light.tx - light.x) * k; light.y += (light.ty - light.y) * k;
    light.pulse = Math.max(0, light.pulse - dt * 4);

    if (phase === 'title' || phase === 'play') {
      acc = Math.min(acc + dt, 0.1);
      while (acc >= C.DT) {
        L.setLight(sim, light.x, light.y);
        remember();
        L.step(sim); drain(); acc -= C.DT;
        effects();             // per step, so a faster screen does not make more sparks
        if (phase !== 'title' && phase !== 'play') break;
      }
      teach();
    }
    if (phase === 'reveal') {
      dark += (0.16 - dark) * (1 - Math.exp(-dt * 3.5));
      var bad = sim.robots.filter(function (r) { return r.sab; });
      for (var i = 0; i < bad.length; i++) {
        var at = 0.35 + i * Math.min(0.16, 0.9 / bad.length);
        if (phaseT >= at && phaseT - dt < at) {
          sfx.reveal(i); ring(bad[i].x, bad[i].y, 2, 13, 0.5, '255,80,50', 3);
          burst(bad[i].x, bad[i].y, 8, 22, 0.5, '255,90,60', 1.2);
        }
      }
      if (phaseT > 1.6) showEnd();
    }

    var i2, p;
    for (i2 = parts.length - 1; i2 >= 0; i2--) {
      p = parts[i2]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i2, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      var dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr;
    }
    for (i2 = floats.length - 1; i2 >= 0; i2--) { floats[i2].life -= dt; if (floats[i2].life <= 0) floats.splice(i2, 1); }
    for (i2 = rings.length - 1; i2 >= 0; i2--) { rings[i2].life -= dt; if (rings[i2].life <= 0) rings.splice(i2, 1); }
    for (i2 = bolts.length - 1; i2 >= 0; i2--) { bolts[i2].life -= dt; if (bolts[i2].life <= 0) bolts.splice(i2, 1); }
    for (i2 = husks.length - 1; i2 >= 0; i2--) { if (clock - husks[i2].t > husks[i2].life) husks.splice(i2, 1); }
    shake = Math.max(0, shake - dt * 40); flash = Math.max(0, flash - dt * 5);
    hud(dt);
  }

  /* The simulation moves in steps of 1/60 s; robots are drawn between the last two of them. */
  function remember() {
    for (var i = 0; i < sim.robots.length; i++) {
      var r = sim.robots[i], p = at[r.id] || (at[r.id] = { px: 0, py: 0, x: 0, y: 0 });
      p.px = r.x; p.py = r.y;
    }
  }
  function place() {
    var k = phase === 'title' || phase === 'play' ? clamp(acc / C.DT, 0, 1) : 1;
    for (var i = 0; i < sim.robots.length; i++) {
      var r = sim.robots[i], p = at[r.id];
      if (!p) p = at[r.id] = { px: r.x, py: r.y, x: 0, y: 0 };
      var dx = r.x - p.px, dy = r.y - p.py, t = dx * dx + dy * dy > 4 ? 1 : k;   // a jump is not a walk
      p.x = p.px + dx * t; p.y = p.py + dy * t;
    }
  }

  /* sparks, smoke and crackle that follow from the state rather than from single events */
  function effects() {
    var worst = 0, i;
    for (i = 0; i < sim.robots.length; i++) {
      var r = sim.robots[i];
      if (r.mode !== 'work' || r.target < 0 || !r.sab) continue;
      var mm = sim.machines[r.target], k = clamp(mm.attT / 2.5, 0.15, 1);
      worst = Math.max(worst, k);
      if (Math.random() < 0.35 + 0.5 * k) {
        var cx = r.x + (mm.x - r.x) * 0.38, cy = r.y + (mm.y - r.y) * 0.38, a = Math.random() * TAU, v = rnd(14, 34 + 30 * k);
        parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.12, 0.4), max: 0.4, color: Math.random() < 0.5 ? '255,236,170' : '255,150,60', size: rnd(0.5, 1.1), drag: 4, top: true, spark: true });
      }
    }
    if (worst > 0 && phase === 'play') sfx.crackle(worst);
    for (i = 0; i < sim.machines.length; i++) {
      var b = sim.machines[i];
      if (b.broken && Math.random() < 0.12) parts.push({ x: b.x + rnd(-4, 4), y: b.y + rnd(-4, 4), vx: rnd(-2, 2), vy: rnd(-2, 2), life: 1.6, max: 1.6, color: '70,62,56', size: rnd(2, 3.5), drag: 0.4, top: false, smoke: true });
    }
  }

  var lastClock = '', lastScore = '', lastCd = -1;
  function hud(dt) {
    var target = phase === 'title' ? 0 : sim.money;
    shownMoney += (target - shownMoney) * (1 - Math.exp(-dt * 12));
    if (Math.abs(target - shownMoney) < 0.6) shownMoney = target;
    var s = money(shownMoney);
    if (s !== lastScore) { elScore.textContent = s; lastScore = s; }
    var left = phase === 'title' ? C.RUN : Math.max(0, C.RUN - sim.t), c = Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2);
    if (c !== lastClock) { elClock.textContent = c; lastClock = c; elNight.style.width = (100 - left / C.RUN * 100).toFixed(1) + '%'; }
    if (phase === 'play' && orderUnlocked) {
      var cd = clamp(sim.orderCd / C.ORDER_CD, 0, 1), full = sim.robots.length >= C.MAX_ROBOTS;
      if (cd !== lastCd) { elOrderCd.style.transform = 'scaleX(' + cd.toFixed(3) + ')'; lastCd = cd; }
      elOrder.classList.toggle('ready', cd === 0 && !full);
      elOrder.classList.toggle('cooling', cd > 0 || full);
    }
  }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  /* The robot's outline: a box with a pointed nose, so its heading reads even as a faint shape. */
  function robotPath(u) {
    ctx.beginPath();
    ctx.moveTo(-2.7 * u, -2.5 * u); ctx.lineTo(1.3 * u, -2.5 * u); ctx.lineTo(3.3 * u, 0); ctx.lineTo(1.3 * u, 2.5 * u); ctx.lineTo(-2.7 * u, 2.5 * u); ctx.closePath();
  }

  function drawFloor() {
    var u = V.sc, x0 = SX(0, 0), y0 = SY(0, 0), w = (V.land ? C.H : C.W) * u, h = (V.land ? C.W : C.H) * u, i;
    ctx.fillStyle = '#0e0b08'; ctx.fillRect(0, 0, V.w, V.h);
    ctx.fillStyle = '#2b2219'; rr(x0, y0, w, h, 3 * u); ctx.fill();
    ctx.save(); rr(x0, y0, w, h, 3 * u); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (i = 10 * u; i < w; i += 10 * u) { ctx.moveTo(x0 + i, y0); ctx.lineTo(x0 + i, y0 + h); }
    for (i = 10 * u; i < h; i += 10 * u) { ctx.moveTo(x0, y0 + i); ctx.lineTo(x0 + w, y0 + i); }
    ctx.stroke();
    ctx.restore();
    // doors: where new robots come in
    for (i = 0; i < 2; i++) {
      var d = C.DOORS[i], dx = SX(d[0], i ? C.H : 0), dy = SY(d[0], i ? C.H : 0);
      ctx.fillStyle = '#6b5530';
      if (V.land) ctx.fillRect(dx - (i ? 0.9 * u : 0), dy - 6 * u, 0.9 * u, 12 * u); else ctx.fillRect(dx - 6 * u, dy - (i ? 0.9 * u : 0), 12 * u, 0.9 * u);
    }
    // routes
    ctx.lineCap = 'round'; ctx.setLineDash([2.2 * u, 2.6 * u]); ctx.lineWidth = Math.max(1.5, 0.7 * u);
    for (i = 0; i < C.LANES.length; i++) {
      var a = sim.machines[C.LANES[i][0]], b = sim.machines[C.LANES[i][1]];
      ctx.strokeStyle = a.broken || b.broken ? 'rgba(120,96,60,0.25)' : '#8a6f38';
      var len = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
      ctx.beginPath(); ctx.moveTo(SX(a.x + ux * 9, a.y + uy * 9), SY(a.x + ux * 9, a.y + uy * 9));
      ctx.lineTo(SX(b.x - ux * 9, b.y - uy * 9), SY(b.x - ux * 9, b.y - uy * 9)); ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawMachine(mc) {
    var u = V.sc, x = SX(mc.x, mc.y), y = SY(mc.x, mc.y), s = 6.6 * u;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(x - s + 0.6 * u, y - s + 1 * u, s * 2, s * 2, 1.4 * u); ctx.fill();
    ctx.fillStyle = mc.broken ? '#26221f' : '#4d5660'; rr(x - s, y - s, s * 2, s * 2, 1.4 * u); ctx.fill();
    ctx.fillStyle = mc.broken ? '#1b1816' : '#6b7783'; rr(x - s + 1 * u, y - s + 1 * u, s * 2 - 2 * u, s * 2 - 2 * u, 1 * u); ctx.fill();
    ctx.fillStyle = mc.broken ? '#141210' : '#39414a'; ctx.beginPath(); ctx.arc(x, y, 3.9 * u, 0, TAU); ctx.fill();
    if (mc.broken) {
      ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 1.1 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 2.4 * u, y - 2.4 * u); ctx.lineTo(x + 2.4 * u, y + 2.4 * u); ctx.moveTo(x + 2.4 * u, y - 2.4 * u); ctx.lineTo(x - 2.4 * u, y + 2.4 * u); ctx.stroke();
      return;
    }
    // a turning rotor: the factory is always moving
    var a = clock * (1.2 + 2.4 * mc.hp / C.HP) + mc.i;
    ctx.strokeStyle = '#c9d2da'; ctx.lineWidth = 0.9 * u; ctx.lineCap = 'round'; ctx.beginPath();
    for (var k = 0; k < 3; k++) { var b = a + k * TAU / 3; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * 3 * u, y + Math.sin(b) * 3 * u); }
    ctx.stroke();
    ctx.fillStyle = '#c9d2da'; ctx.beginPath(); ctx.arc(x, y, 0.9 * u, 0, TAU); ctx.fill();
  }

  /* Health lamps glow in the dark: five segments, so the count says it as well as the colour. */
  function drawLamps(mc) {
    if (mc.broken) return;
    var u = V.sc, x = SX(mc.x, mc.y), y = SY(mc.x, mc.y) + 7.9 * u, n = Math.ceil(mc.hp / C.HP * 5 - 0.001), w = 2 * u, g = 0.5 * u;
    var col = n >= 4 ? '120,230,150' : n >= 2 ? '255,190,70' : '255,80,60';
    var blink = n <= 1 ? 0.55 + 0.45 * Math.sin(clock * 12) : 1;
    for (var i = 0; i < 5; i++) {
      ctx.fillStyle = i < n ? 'rgba(' + col + ',' + (0.95 * blink) + ')' : 'rgba(90,80,66,0.55)';
      ctx.fillRect(x - (5 * w + 4 * g) / 2 + i * (w + g), y, w, 1.1 * u);
    }
  }

  function drawRobot(r, alphaOutline) {
    var u = V.sc, p = at[r.id], x = SX(p.x, p.y), y = SY(p.x, p.y), want = screenAngle(r.hx, r.hy), a = angles[r.id];
    if (a == null) a = want;
    var da = Math.atan2(Math.sin(want - a), Math.cos(want - a));
    if (alphaOutline == null) a += da * (1 - Math.exp(-frameDt * 17));
    angles[r.id] = a;
    var age = clock - (born[r.id] || -9), pop = age < 0.35 ? 0.6 + 0.4 * Math.sin(age / 0.35 * Math.PI / 2) + 0.25 * Math.sin(age / 0.35 * Math.PI) : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(pop, pop);
    if (alphaOutline != null) {
      robotPath(u); ctx.strokeStyle = 'rgba(190,170,140,' + alphaOutline + ')'; ctx.lineWidth = Math.max(1.25, 0.34 * u); ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore(); return;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.save(); ctx.translate(0.4 * u, 0.7 * u); robotPath(u); ctx.fill(); ctx.restore();
    robotPath(u); ctx.fillStyle = '#e4dccb'; ctx.fill(); ctx.strokeStyle = '#4a4338'; ctx.lineWidth = Math.max(1, 0.3 * u); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = '#2c2a28'; ctx.beginPath(); ctx.moveTo(1.1 * u, -1.7 * u); ctx.lineTo(2.5 * u, 0); ctx.lineTo(1.1 * u, 1.7 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1.55 * u, -0.75 * u, 0.36 * u, 0, TAU); ctx.arc(1.55 * u, 0.75 * u, 0.36 * u, 0, TAU); ctx.fill();
    if (r.box) {
      ctx.fillStyle = '#c8924e'; ctx.fillRect(-2.2 * u, -1.6 * u, 2.9 * u, 3.2 * u);
      ctx.strokeStyle = '#7d5526'; ctx.lineWidth = Math.max(1, 0.25 * u); ctx.strokeRect(-2.2 * u, -1.6 * u, 2.9 * u, 3.2 * u);
      ctx.beginPath(); ctx.moveTo(-0.75 * u, -1.6 * u); ctx.lineTo(-0.75 * u, 1.6 * u); ctx.stroke();
    } else {
      ctx.strokeStyle = '#a69d8c'; ctx.lineWidth = Math.max(1, 0.22 * u); ctx.strokeRect(-2 * u, -1.4 * u, 2.5 * u, 2.8 * u);
    }
    ctx.restore();
  }

  function drawHusk(h, top) {
    var u = V.sc, x = SX(h.x, h.y), y = SY(h.x, h.y), a = screenAngle(h.hx, h.hy);
    if (h.bad) {            // the mask comes off for a moment as it bursts
      if (!top) return;
      var k = (clock - h.t) / h.life;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1 + k * 0.5, 1 + k * 0.5); ctx.globalAlpha = 1 - k;
      robotPath(u); ctx.fillStyle = '#ff5a3c'; ctx.fill(); ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 0.4 * u; ctx.stroke();
      ctx.strokeStyle = '#1a0805'; ctx.lineWidth = 0.6 * u; ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(-1.4 * u, -1.2 * u); ctx.lineTo(1 * u, 1.2 * u); ctx.moveTo(1 * u, -1.2 * u); ctx.lineTo(-1.4 * u, 1.2 * u); ctx.stroke();
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    if (top) { robotPath(u); ctx.strokeStyle = 'rgba(120,130,150,0.3)'; ctx.lineWidth = Math.max(1, 0.3 * u); ctx.setLineDash([u, u]); ctx.stroke(); ctx.setLineDash([]); }
    else {
      robotPath(u); ctx.fillStyle = '#5b5852'; ctx.fill(); ctx.strokeStyle = '#2e2c29'; ctx.lineWidth = 0.3 * u; ctx.stroke();
      ctx.fillStyle = '#23211f'; ctx.beginPath(); ctx.moveTo(1.1 * u, -1.7 * u); ctx.lineTo(2.5 * u, 0); ctx.lineTo(1.1 * u, 1.7 * u); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    if (!top) {
      var bx = SX(h.bx, h.by), by = SY(h.bx, h.by);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(0.5);
      ctx.fillStyle = '#c8924e'; ctx.fillRect(-1.4 * u, -1.4 * u, 2.8 * u, 2.8 * u); ctx.strokeStyle = '#7d5526'; ctx.lineWidth = 0.25 * u; ctx.strokeRect(-1.4 * u, -1.4 * u, 2.8 * u, 2.8 * u);
      ctx.restore();
    }
  }

  function drawParts(top) {
    var u = V.sc;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.top !== top) continue;
      var k = clamp(p.life / p.max, 0, 1), x = SX(p.x, p.y), y = SY(p.x, p.y);
      if (p.spark) {
        var vx = V.land ? p.vy : p.vx, vy = V.land ? p.vx : p.vy;
        ctx.strokeStyle = 'rgba(' + p.color + ',' + k + ')'; ctx.lineWidth = Math.max(1, p.size * u * 0.5); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx * 0.05 * u, y - vy * 0.05 * u); ctx.stroke();
      } else if (p.box) {
        ctx.fillStyle = 'rgba(' + p.color + ',' + k + ')'; ctx.fillRect(x - p.size * u * k, y - p.size * u * k, p.size * 2 * u * k, p.size * 2 * u * k);
      } else {
        ctx.fillStyle = 'rgba(' + p.color + ',' + (p.smoke ? k * 0.5 : k) + ')';
        ctx.beginPath(); ctx.arc(x, y, p.size * u * (p.smoke ? 1.6 - k * 0.8 : 0.4 + k * 0.6) * 0.5, 0, TAU); ctx.fill();
      }
    }
  }

  /* ---------- repainting only what changed ----------
     The floor is painted once onto its own canvas. Each frame the tiles that hold something moving,
     now or in the last frame, are copied back from it and everything in them is drawn again. Whatever
     draw() paints must lie inside a tile marked by markAll(), or it leaves a trail. */
  var TILE = 32, cols = 0, rows = 0, tiles, stale;
  var bg = document.createElement('canvas'), bgCtx = bg.getContext('2d', { alpha: false }), bgKey = -1;
  var paintedDark = -1, pool = null, warmth = null, poolKey = '', warmKey = '', glow = null, shifted = '', flashed = '';
  function resetPaint() {
    cols = Math.ceil(canvas.width / TILE); rows = Math.ceil(canvas.height / TILE);
    tiles = new Uint8Array(cols * rows); stale = new Uint8Array(cols * rows);
    bg.width = canvas.width; bg.height = canvas.height;
    bgKey = -1; poolKey = warmKey = '';
  }
  function paintFloor() {
    var key = 0;
    for (var i = 0; i < sim.machines.length; i++) if (sim.machines[i].broken) key |= 1 << i;
    if (key === bgKey) return false;
    bgKey = key;
    var main = ctx; ctx = bgCtx; ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); drawFloor(); ctx = main;
    return true;
  }
  function markBox(x0, y0, x1, y1) {
    var k = V.dpr / TILE;
    var i0 = Math.max(0, Math.floor((x0 - 3) * k)), i1 = Math.min(cols - 1, Math.floor((x1 + 3) * k));
    var j1 = Math.min(rows - 1, Math.floor((y1 + 3) * k));
    for (var j = Math.max(0, Math.floor((y0 - 3) * k)); j <= j1; j++) for (var i = i0; i <= i1; i++) tiles[j * cols + i] = 1;
  }
  function mark(x, y, r) { markBox(x - r, y - r, x + r, y + r); }
  function markAll() {
    var u = V.sc, i, r, p;
    mark(SX(light.x, light.y), SY(light.x, light.y), C.LIGHT_R * u * (1 + 0.1 * light.pulse) * 1.3);
    for (i = 0; i < sim.machines.length; i++) {
      var mc = sim.machines[i];
      mark(SX(mc.x, mc.y), SY(mc.x, mc.y), (mc.att > 0 ? 14.5 : 9.6) * u);
    }
    for (i = 0; i < sim.robots.length; i++) {
      r = sim.robots[i]; p = at[r.id];
      mark(SX(p.x, p.y), SY(p.x, p.y), (phase === 'reveal' || phase === 'end') && r.sab ? 7 * u : 5.2 * u);
      if (r.mode === 'work' && r.target >= 0 && r.sab) {
        var mm = sim.machines[r.target], cx = p.x + (mm.x - p.x) * 0.38, cy = p.y + (mm.y - p.y) * 0.38;
        mark(SX(cx, cy), SY(cx, cy), 9 * u);
      }
    }
    for (i = 0; i < husks.length; i++) {
      var h = husks[i];
      mark(SX(h.x, h.y), SY(h.x, h.y), (h.bad ? 6.2 : 4.4) * u);
      if (!h.bad) mark(SX(h.bx, h.by), SY(h.bx, h.by), 2.4 * u);
    }
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      var reach = p.spark ? (Math.abs(p.vx) + Math.abs(p.vy)) * 0.05 + p.size : p.box ? p.size * 1.1 : p.size;
      mark(SX(p.x, p.y), SY(p.x, p.y), reach * u + 1);
    }
    for (i = 0; i < rings.length; i++) {
      var q = rings[i];
      mark(SX(q.x, q.y), SY(q.x, q.y), q.r1 * u + q.w * Math.max(1, u * 0.25) / 2 + 1);
    }
    for (i = 0; i < bolts.length; i++) mark(SX(bolts[i].x, bolts[i].y), SY(bolts[i].x, bolts[i].y), 11 * u);
    for (i = 0; i < floats.length; i++) {
      var f = floats[i], fs = Math.max(15, (f.big ? 4.4 : 3) * u) * 1.1, half = fs * f.text.length * 0.4 + 6;
      var fx = clamp(SX(f.x, f.y), 40, V.w - 40), fy = SY(f.x, f.y) - (1 - f.life / 1.3) * 9 * u - (V.land ? 5 * u : 0);
      markBox(fx - half, fy - fs * 0.8 - 6, fx + half, fy + fs * 0.8 + 6);
    }
  }
  /* Runs of tiles that need repainting, as one path in canvas pixels; with copy, the floor is put back too.
     hole is a square [left, top, size] left out of the path. */
  function repaintPath(copy, hole) {
    ctx.beginPath();
    for (var j = 0; j < rows; j++) {
      for (var i = 0; i < cols; i++) {
        var n = j * cols + i;
        if (!tiles[n] && !stale[n]) continue;
        var from = i;
        while (i + 1 < cols && (tiles[n + 1] || stale[n + 1])) { i++; n++; }
        var x = from * TILE, y = j * TILE, w = Math.min((i + 1) * TILE, canvas.width) - x, h = Math.min(y + TILE, canvas.height) - y;
        if (copy) ctx.drawImage(bg, x, y, w, h, x, y, w, h);
        if (!hole) { ctx.rect(x, y, w, h); continue; }
        var top = Math.max(y, hole[1]), bottom = Math.min(y + h, hole[1] + hole[2]);
        if (top >= bottom) { ctx.rect(x, y, w, h); continue; }
        if (top > y) ctx.rect(x, y, w, top - y);
        if (bottom < y + h) ctx.rect(x, bottom, w, y + h - bottom);
        var left = Math.min(x + w, hole[0]), right = Math.max(x, hole[0] + hole[2]);
        if (left > x) ctx.rect(x, top, left - x, bottom - top);
        if (right < x + w) ctx.rect(right, top, x + w - right, bottom - top);
      }
    }
  }
  /* A radial gradient painted once into a square picture, to be copied instead of computed.
     With flat, the square is filled with that colour and the gradient cuts into it, so that its corners
     come out exactly as the same colour filled straight onto the canvas and no edge shows. */
  function radial(radius, stops, flat) {
    var c = document.createElement('canvas'), size = Math.max(1, Math.ceil(radius) * 2), g = c.getContext('2d');
    c.width = c.height = size;
    var gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, radius);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    if (flat) { g.fillStyle = flat; g.fillRect(0, 0, size, size); g.globalCompositeOperation = 'destination-out'; }
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return c;
  }
  function draw() {
    var u = V.sc, i, r, d, p;
    place();
    // the shake moves the whole canvas, so nothing has to be repainted for it
    var move = shake > 0.1 ? 'translate(' + (rnd(-1, 1) * shake * 0.5).toFixed(2) + 'px,' + (rnd(-1, 1) * shake * 0.5).toFixed(2) + 'px)' : '';
    if (move !== shifted) canvas.style.transform = shifted = move;

    var everything = paintFloor() || Math.abs(dark - paintedDark) > 0.003;
    if (everything) paintedDark = dark;
    var swap = stale; stale = tiles; tiles = swap; tiles.fill(everything ? 1 : 0);
    markAll();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    repaintPath(true);
    ctx.save();
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    for (i = 0; i < husks.length; i++) drawHusk(husks[i], false);
    drawParts(false);
    for (i = 0; i < sim.machines.length; i++) drawMachine(sim.machines[i]);
    for (i = 0; i < sim.robots.length; i++) drawRobot(sim.robots[i], null);

    // darkness with one soft-edged pool of sodium light
    var lx = SX(light.x, light.y), ly = SY(light.x, light.y), R = C.LIGHT_R * u * (1 + 0.1 * light.pulse);
    var shade = paintedDark;   // the tiles left alone were darkened by this much, so all the others are too
    var R0 = C.LIGHT_R * u * V.dpr, key = R0 + ' ' + shade;
    if (key !== poolKey) {
      poolKey = key;
      // how much of the darkness is taken away, from the middle of the light to its edge
      pool = radial(R0 * 1.14, [[0, 'rgba(0,0,0,1)'], [0.72, 'rgba(0,0,0,0.92)'], [0.9, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']], 'rgba(8,5,3,' + shade + ')');
    }
    key = String(R0);
    if (key !== warmKey) {
      warmKey = key;
      warmth = radial(R0 * 1.3, [[0, 'rgba(255,176,64,0.55)'], [0.75, 'rgba(255,160,50,0.3025)'], [1, 'rgba(255,150,40,0)']]);
    }
    if (!glow) glow = radial(64, [[0, 'rgba(255,210,120,0.5)'], [1, 'rgba(255,120,40,0)']]);
    // both pictures are copied to whole canvas pixels; they only grow during a zap's pulse
    var grow = R / (C.LIGHT_R * u), cx0 = lx * V.dpr, cy0 = ly * V.dpr, side = Math.round(pool.width * grow);
    var hole = [Math.round(cx0 - side / 2), Math.round(cy0 - side / 2), side];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    repaintPath(false, hole);
    ctx.fillStyle = 'rgba(8,5,3,' + shade + ')'; ctx.fill();
    ctx.drawImage(pool, hole[0], hole[1], side, side);
    ctx.globalCompositeOperation = 'lighter';
    var side2 = Math.round(warmth.width * grow);
    ctx.globalAlpha = (0.2 + 0.35 * light.pulse) / 0.55;
    ctx.drawImage(warmth, Math.round(cx0 - side2 / 2), Math.round(cy0 - side2 / 2), side2, side2);
    ctx.globalAlpha = 1;
    if (phase === 'reveal' || phase === 'end') { repaintPath(false); ctx.fillStyle = 'rgba(255,170,70,' + (0.9 - shade) * 0.12 + ')'; ctx.fill(); }
    ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
    // glow of sparks
    for (i = 0; i < sim.robots.length; i++) {
      r = sim.robots[i];
      if (r.mode !== 'work' || r.target < 0 || !r.sab) continue;
      p = at[r.id];
      var mm = sim.machines[r.target], cx = p.x + (mm.x - p.x) * 0.38, cy = p.y + (mm.y - p.y) * 0.38, gr = (5 + 4 * Math.random()) * u;
      ctx.drawImage(glow, SX(cx, cy) - gr, SY(cx, cy) - gr, gr * 2, gr * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // what shows in the dark: outlines, lamps, damage rings, sparks
    ctx.strokeStyle = 'rgba(255,200,120,' + (0.16 + 0.25 * light.pulse) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, R, 0, TAU); ctx.stroke();
    for (i = 0; i < sim.machines.length; i++) {
      var mc = sim.machines[i], x = SX(mc.x, mc.y), y = SY(mc.x, mc.y), s = 6.6 * u;
      d = Math.hypot(mc.x - light.x, mc.y - light.y);
      ctx.strokeStyle = 'rgba(150,140,125,' + (mc.broken ? 0.16 : 0.3) * dark + ')'; ctx.lineWidth = 1; rr(x - s, y - s, s * 2, s * 2, 1.4 * u); ctx.stroke();
      drawLamps(mc);
      if (mc.att > 0) {
        var k = clamp(mc.attT / 2.5, 0, 1), pr = (9.5 + 1.2 * Math.sin(clock * 14) + 2.5 * k) * u;
        ctx.strokeStyle = 'rgba(255,90,50,' + (0.55 + 0.4 * Math.sin(clock * 14)) + ')'; ctx.lineWidth = (0.6 + 1.2 * k) * u;
        ctx.setLineDash([3 * u, 2 * u]); ctx.lineDashOffset = -clock * 30 * u;
        ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    for (i = 0; i < husks.length; i++) drawHusk(husks[i], true);
    for (i = 0; i < sim.robots.length; i++) {
      r = sim.robots[i]; p = at[r.id]; d = Math.hypot(p.x - light.x, p.y - light.y);
      var al = clamp((d - C.LIGHT_R * 0.82) / (C.LIGHT_R * 0.3), 0, 1) * 0.5 * clamp(dark / 0.9, 0, 1);
      if (al > 0.02) drawRobot(r, al);
    }
    drawParts(true);
    for (i = 0; i < rings.length; i++) {
      var q = rings[i], t = 1 - q.life / q.max, e = 1 - (1 - t) * (1 - t);
      ctx.strokeStyle = 'rgba(' + q.color + ',' + (1 - t) * (q.dim ? 0.5 : 1) + ')'; ctx.lineWidth = q.w * (1 - t * 0.6) * Math.max(1, u * 0.25);
      ctx.beginPath(); ctx.arc(SX(q.x, q.y), SY(q.x, q.y), (q.r0 + (q.r1 - q.r0) * e) * u, 0, TAU); ctx.stroke();
    }
    for (i = 0; i < bolts.length; i++) {
      var b = bolts[i], bx = SX(b.x, b.y), by = SY(b.x, b.y);
      ctx.strokeStyle = 'rgba(255,250,225,' + clamp(b.life / 0.16, 0, 1) + ')'; ctx.lineWidth = Math.max(2, 0.6 * u); ctx.lineJoin = 'miter';
      for (var j = 0; j < 5; j++) {
        var an = b.seed + j * TAU / 5, px = bx, py = by;
        ctx.beginPath(); ctx.moveTo(px, py);
        for (var sgm = 1; sgm <= 3; sgm++) { var rad = sgm * 3.4 * u, jit = Math.sin(b.seed * 7 + j * 3 + sgm * 5) * 0.5; ctx.lineTo(bx + Math.cos(an + jit) * rad, by + Math.sin(an + jit) * rad); }
        ctx.stroke();
      }
    }
    // the punchline: every saboteur still on the floor is shown
    if (phase === 'reveal' || phase === 'end') {
      var n = 0;
      for (i = 0; i < sim.robots.length; i++) {
        r = sim.robots[i];
        if (!r.sab) continue;
        var when = 0.35 + n * Math.min(0.16, 0.9 / Math.max(1, sim.over.badLeft)); n++;
        var since = (phase === 'end' ? 99 : phaseT) - when;
        if (since < 0) continue;
        p = at[r.id];
        var rx = SX(p.x, p.y), ry = SY(p.x, p.y), grow = Math.min(1, since / 0.18), beat = 1 + 0.08 * Math.sin(clock * 7 + n);
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(angles[r.id] || 0); ctx.scale(grow, grow);
        robotPath(u); ctx.fillStyle = '#ff5a3c'; ctx.fill(); ctx.strokeStyle = '#2a0c06'; ctx.lineWidth = 0.35 * u; ctx.stroke();
        ctx.strokeStyle = '#1a0805'; ctx.lineWidth = 0.6 * u; ctx.lineCap = 'round'; ctx.beginPath();
        ctx.moveTo(-1.4 * u, -1.2 * u); ctx.lineTo(1 * u, 1.2 * u); ctx.moveTo(1 * u, -1.2 * u); ctx.lineTo(-1.4 * u, 1.2 * u); ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = Math.max(2, 0.5 * u);
        ctx.beginPath(); ctx.arc(rx, ry, 5.6 * u * beat * grow, 0, TAU); ctx.stroke();
      }
    }
    for (i = 0; i < floats.length; i++) {
      var f = floats[i], ft = 1 - f.life / 1.3, fs = Math.max(15, (f.big ? 4.4 : 3) * u) * (ft < 0.12 ? 0.6 + ft / 0.12 * 0.5 : 1.1 - Math.min(0.1, (ft - 0.12) * 0.5));
      ctx.font = '800 ' + fs.toFixed(1) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var fx = clamp(SX(f.x, f.y), 40, V.w - 40), fy = SY(f.x, f.y) - ft * 9 * u - (V.land ? 5 * u : 0);
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,' + clamp(f.life * 2, 0, 0.85) + ')'; ctx.strokeText(f.text, fx, fy);
      ctx.fillStyle = 'rgba(' + f.color + ',' + clamp(f.life * 2, 0, 1) + ')'; ctx.fillText(f.text, fx, fy);
    }
    ctx.restore();
    // the flash is a layer of its own over the canvas
    var f2 = flash > 0.01 ? (flash * 0.16).toFixed(3) + ' ' + flashColor : '';
    if (f2 !== flashed) {
      flashed = f2;
      elFlash.style.backgroundColor = 'rgb(' + flashColor + ')';
      elFlash.style.opacity = f2 ? (flash * 0.16).toFixed(3) : '0';
      elFlash.style.visibility = f2 ? 'visible' : 'hidden';
    }
  }

  /* ---------- loop ---------- */
  function frame(now) {
    requestAnimationFrame(frame);
    if (paused) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; frameDt = dt;
    update(dt);
    draw();
  }

  /* For tools/play.js: where things are on screen. It reports nothing a player could not see. */
  window.__lightsOn = {
    probe: function () {
      var rect = elOrder.getBoundingClientRect();
      return {
        phase: phase, t: sim.t, money: sim.money, broken: sim.broken, over: sim.over, land: V.land, scale: V.sc, hint: elHint.classList.contains('show') ? elHint.textContent : '',
        field: { x: SX(0, 0), y: SY(0, 0), w: (V.land ? C.H : C.W) * V.sc, h: (V.land ? C.W : C.H) * V.sc },
        light: { x: SX(light.x, light.y), y: SY(light.x, light.y), r: C.LIGHT_R * V.sc },
        robots: sim.robots.map(function (r) { return { x: SX(r.x, r.y), y: SY(r.x, r.y), off: L.offRoute(sim, r), lit: Math.hypot(r.x - light.x, r.y - light.y) < C.LIGHT_R }; }),
        sparks: sim.machines.filter(function (k) { return k.att > 0; }).map(function (k) { return { x: SX(k.x, k.y), y: SY(k.x, k.y) }; }),
        order: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: rect.width, h: rect.height, ready: orderUnlocked && sim.orderCd <= 0 },
        counts: { robots: sim.robots.length, zappedBad: sim.zappedBad, zappedGood: sim.zappedGood, ordered: sim.ordered }
      };
    }
  };

  layout();
  elOrder.classList.add('locked');
  requestAnimationFrame(frame);
})();
