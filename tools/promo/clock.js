/* Virtual time for filming (promo capture only, never part of the game build).
   Until __vt.go() runs, time and frames pass normally so the city can load.
   After it, time only moves when __vt.step(ms) is called: every frame is drawn
   at exactly the same interval however slowly software WebGL renders it. */
(() => {
  const realNow = performance.now.bind(performance);
  const realRaf = window.requestAnimationFrame.bind(window);
  const realDate = Date.now;
  const t0 = realDate();
  let manual = false;
  let vt = 0;
  let q = [];
  performance.now = () => (manual ? vt : realNow());
  Date.now = () => (manual ? t0 + vt : realDate());
  window.requestAnimationFrame = cb => {
    if (!manual) return realRaf(cb);
    q.push(cb);
    return q.length;
  };
  const realCancel = window.cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = id => {
    if (!manual) realCancel(id);
  };
  try {
    Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true });
  } catch (e) {}
  // Film the desktop city (full traffic and crowds), not the small-device one.
  try {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
  } catch (e) {}
  window.__cap = { cam: null, f: 0 };
  window.__vt = {
    go() {
      vt = realNow();
      manual = true;
    },
    step(ms) {
      vt += ms;
      const list = q;
      q = [];
      for (const cb of list) cb(vt);
      return list.length;
    },
    now: () => vt,
    pending: () => q.length
  };
})();
