/* Shared by every version: draws fewer pixels when the game runs slowly.
   The games size their canvas from devicePixelRatio on every resize, so this reports a smaller
   ratio and asks for a resize. The games' own code is unchanged. */
(function () {
  'use strict';
  const MAX_PIXELS = 2.4e6, SLOW = 21; // SLOW: milliseconds a frame, about 48 a second
  const own = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  const real = () => (own && own.get ? own.get.call(window) : own && own.value) || 1;
  const start = () => Math.min(real(), 2, Math.sqrt(MAX_PIXELS / Math.max(1, innerWidth * innerHeight)));
  const floor = () => Math.max(0.5, Math.min(0.8, Math.sqrt(2.6e5 / Math.max(1, innerWidth * innerHeight))));
  let ratio = start(), size = innerWidth + 'x' + innerHeight, asked = false, last = 0, frames = [], before = null, settled = 0, wait = 300;
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => ratio });
  const observers = new Set(), Native = window.ResizeObserver; // some versions size the canvas from an observer
  if (Native) window.ResizeObserver = class extends Native {
    constructor(callback) { super(callback); observers.add(() => callback([], this)); }
  };
  function apply(next) {
    ratio = next; asked = true;
    window.dispatchEvent(new Event('resize')); observers.forEach(f => f());
    asked = false; frames = []; wait = performance.now() + 120;
  }
  window.addEventListener('resize', () => { // a real resize or rotation: start again
    const now = innerWidth + 'x' + innerHeight;
    if (asked || now === size) return;
    size = now; ratio = start(); frames = []; before = null; settled = 0; wait = performance.now() + 300;
  }, true);
  document.addEventListener('visibilitychange', () => { last = 0; frames = []; wait = performance.now() + 300; });
  requestAnimationFrame(function watch(t) {
    requestAnimationFrame(watch);
    const dt = t - last; last = t;
    if (dt <= 0 || dt > 1500 || t - dt < wait) return;
    frames.push(dt);
    const total = frames.reduce((a, b) => a + b, 0);
    if (frames.length < 4 || total < 300) return;
    const ms = frames.slice().sort((a, b) => a - b)[frames.length >> 1]; frames = [];
    if (settled) { // stopped earlier; try again only if it has become much slower since
      if (ms < settled * 1.35) return;
      settled = 0;
    }
    if (before && ms > before.ms * 0.9) { // fewer pixels did not help (a 30 Hz screen, say): undo and stop
      if (++before.tries > 2 && ms < 37) { const back = before.ratio; before = null; settled = ms; apply(back); return; }
    } else if (before) before = null;
    if (ms > SLOW && ratio > floor() + 0.01) {
      before = before || { ms, ratio, tries: 0 };
      apply(Math.max(floor(), ratio * Math.max(0.45, Math.min(0.85, Math.sqrt(16 / ms)))));
    }
  });
})();
