// Adds a camera hook for filming to the engine before a capture build. Run only in the promo workflow;
// the change is never committed. Without window.__cap (every real visit) the game behaves as before.
import { readFileSync, writeFileSync } from 'node:fs';
const f = new URL('../../src/game/engine.js', import.meta.url);
let s = readFileSync(f, 'utf8');
const swaps = [
  [
    'xs.refl&&xs.refl();INK.render(xs.scene,xs.cam)',
    'window.__cap&&window.__cap.cam&&window.__cap.cam(xs.cam,t);xs.refl&&xs.refl();INK.render(xs.scene,xs.cam)'
  ],
  ['beam.visible=ring.visible=true', 'beam.visible=ring.visible=!window.__cap']
];
for (const [a, b] of swaps) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`expected one "${a}", found ${n}`);
  s = s.replace(a, b);
}
writeFileSync(f, s);
console.log('engine patched for capture');
