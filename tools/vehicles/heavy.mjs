// Trucks, the city bus, the wheel loader and two-wheelers for Stacks City v23. Built from rounded boxes, tubes and decals.
import { THREE, V, decal, F, addWheel, rider, skinBVH } from './lib.mjs';
import { mirrors as carMirrors } from './cars.mjs';
const sk = (K, g) => { K.skin.push(g); return g };
const sides = (K, x, y, hu, hv, panel, o = {}) => { for (const s of [1, -1]) decal(K, { frame: F.side(x, y, s, hu, hv), panel, s: o.s, nu: o.nu ?? 24, nv: o.nv ?? 3, pe: o.pe ?? 12, off: o.off ?? .008 }) };
// a cab-over truck cab, front face at x = L. Returns the cab's rear x.
export function cabOver(K, { L, W, cabL = 1.75, cabH = 2.6, y0 = .62, crew = false }) {
  const x0 = L - cabL, cx = L - cabL / 2, h = cabH - y0;
  sk(K, K.box(cabL, h, W, { paint: true, at: [cx, y0 + h / 2, 0] }, .14));
  // windscreen and side glass, proud of the shell with a black surround
  K.box(.03, .98, W - .16, { s: 'black', at: [L + .004, cabH - .6, 0] }, .01); K.box(.02, .86, W - .3, { glass: true, at: [L + .022, cabH - .62, 0] });
  for (const s of [1, -1]) { const wl = crew ? cabL * .78 : cabL * .5, wx = L - .18 - wl / 2;
    K.box(wl + .08, .78, .02, { s: 'black', at: [wx, cabH - .66, s * (W / 2 + .004)] }); K.box(wl, .68, .02, { glass: true, at: [wx, cabH - .66, s * (W / 2 + .016)] });
    if (crew) K.box(.05, .78, .024, { s: 'black', at: [wx - .02, cabH - .66, s * (W / 2 + .02)] });
    for (const dx of crew ? [L - .1, L - cabL * .5, x0 + .08] : [L - .1, L - cabL + .2]) K.box(.012, h - .25, .012, { s: 'black', at: [dx, y0 + h / 2 + .05, s * (W / 2 + .004)] });
    K.box(.1, .03, .02, { s: 'chrome', at: [L - cabL * (crew ? .52 : .9) + .2, cabH - 1.12, s * (W / 2 + .01)] });
    // steps, mirror arm and big mirror head
    K.box(.42, .05, .22, { s: 'dsteel', at: [L - .45, .38, s * (W / 2 - .08)] }); K.box(.42, .05, .2, { s: 'dsteel', at: [L - .45, .14 + .38 * 0 + .02 + .24, s * (W / 2 - .06)] });
    K.tube([L - .12, cabH - .5, s * (W / 2)], [L + .02, cabH - .5, s * (W / 2 + .22)], .02, { s: 'black' });
    K.box(.08, .36, .2, { s: 'black', at: [L + .03, cabH - .72, s * (W / 2 + .26)] }, .02); K.box(.01, .32, .16, { s: 'mirror', at: [L - .015, cabH - .72, s * (W / 2 + .26)] }) }
  // roof visor and marker lamps
  K.box(.3, .05, W - .1, { paint: true, at: [L - .05, cabH + .03, 0] }, .02);
  for (const z of [-.6, -.3, 0, .3, .6]) K.box(.04, .03, .08, { s: 'amber', at: [L + .1, cabH + .06, z * W / 2.2] });
  // front: bumper, grille, lamps (decals land on the shell, so build the skin first)
  K.box(.24, .34, W + .02, { s: 'dsteel', at: [L - .05, .5, 0] }, .04);
  K.box(.1, .14, .28, { s: 'black', at: [L + .07, .52, 0] });
  skinBVH(K);
  decal(K, { frame: F.front(L + .3, 1.1, 0, .62, .26), panel: 'grilleT', nu: 12, nv: 5, pe: 6 });
  for (const s of [1, -1]) { decal(K, { frame: F.front(L + .3, .8, s * (W / 2 - .3), .2, .08), panel: 'headA', nu: 10, nv: 4, pe: 4 }); decal(K, { frame: F.front(L + .3, .66, s * (W / 2 - .3), .12, .02), s: 'amber', nu: 3, nv: 1, pe: 4 }) }
  decal(K, { frame: F.front(L + .3, .48, 0, .13, .028), panel: 'plate1', nu: 6, nv: 2, pe: 12, off: .014 });
  // dash and seats seen through the glass
  K.box(.3, .2, W - .3, { s: 'dash', at: [L - .25, cabH - 1.2, 0], solid: false });
  for (const z of [.5, -.5]) { K.box(.45, .12, .48, { s: 'seat', at: [L - .9, cabH - 1.6, z * (W / 2 - .35) * 2], solid: false }); K.box(.12, .65, .46, { s: 'seat', at: [L - 1.12, cabH - 1.25, z * (W / 2 - .35) * 2], rot: [0, 0, .12], solid: false }) }
  const sw = new THREE.TorusGeometry(.22, .025, 6, 18); K.add(sw, { s: 'black', rot: [0, Math.PI / 2, .45], at: [L - .55, cabH - 1.2, W / 2 - .55], solid: false });
  return x0;
}
const chassis = (K, x0, x1, W) => { K.box(x1 - x0, .24, .9, { s: 'chassis', at: [(x0 + x1) / 2, .62, 0] }); for (const s of [1, -1]) K.box(x1 - x0, .2, .1, { s: 'chassis', at: [(x0 + x1) / 2, .64, s * .42] }) };
const guard = (K, x, r, W, s) => { for (const z of [1, -1]) { const g = new THREE.CylinderGeometry(r + .12, r + .12, .32, 14, 1, true, -Math.PI / 2, Math.PI); K.add(g, { s, rot: [Math.PI / 2, 0, 0], at: [x, r, z * (W / 2 - .17)], solid: false }) } };
const rearLights = (K, x, y, W) => { for (const s of [1, -1]) { K.box(.04, .12, .3, { panel: 'tailA', at: [x - .02, y, s * (W / 2 - .25)] }); K.box(.04, .06, .08, { s: 'amber', at: [x - .02, y, s * (W / 2 - .48)] }) }
  K.box(.04, .12, .52, { panel: 'plate2', at: [x - .02, y - .02, 0] }); K.box(.12, .14, W, { s: 'dsteel', at: [x + .02, y - .24, 0] }) };
const wheelsTruck = (K, xs, r, tw, wz, style = 'steel', dual = []) => { for (const x of xs) for (const z of [-wz, wz]) { addWheel(K, x, r, z, { r, tw, style, caliper: 'black' }); if (dual.includes(x)) addWheel(K, x, r, z - Math.sign(z) * (tw + .02), { r, tw, style, caliper: 'black' }) } };

export const HEAVY = {
  delivery: K => { const L = 6.2, W = 2.16, r = .42, tw = .25; const x0 = cabOver(K, { L, W, cabH: 2.55 });
    chassis(K, .1, x0, W); const bx = x0 - .1, bl = bx - .02; sk(K, K.box(bl, 2.45, W + .04, { s: 'white', at: [bl / 2 + .02, .82 + 1.225, 0] }, .05)); skinBVH(K);
    sides(K, bl / 2, 1.95, bl / 2 - .25, .62, 'freight', { nu: 30, nv: 8 });
    K.box(.02, 2.2, .02, { s: 'black', at: [.005, 2.05, 0] }); for (const z of [-.6, .6]) K.box(.02, 1.9, .04, { s: 'chrome', at: [0, 2.0, z] });
    rearLights(K, .02, .72, W); guard(K, 1.25, r, W, 'black'); wheelsTruck(K, [1.25, L - .95], r, tw, W / 2 - tw / 2 - .02, 'steel', [1.25]);
    return { wx: [1.25, L - .95], wz: W / 2 - tw / 2 - .02, r, rb: r, W, col: [.92, .92, .9] } },
  'delivery-flat': K => { const L = 6.0, W = 2.1, r = .42, tw = .25; const x0 = cabOver(K, { L, W, cabH: 2.45 });
    chassis(K, .1, x0, W); const bl = x0 - .15; K.box(bl, .12, W, { s: 'dsteel', at: [bl / 2 + .05, .86, 0] });
    for (const s of [1, -1]) K.box(bl, .42, .05, { paint: true, at: [bl / 2 + .05, 1.13, s * (W / 2 - .02)] });
    K.box(.05, .42, W, { paint: true, at: [.07, 1.13, 0] }); K.box(.06, 1.2, W, { s: 'dsteel', at: [x0 - .12, 1.5, 0] });
    for (const [x, z, s] of [[2.6, -.45, 'wood'], [2.6, .45, 'wood'], [1.5, 0, 'tarp'], [.8, .3, 'canvas']]) K.box(.9, .75, .85, { s, at: [x, 1.3, z] }, .03);
    rearLights(K, .05, .72, W); guard(K, 1.2, r, W, 'black'); wheelsTruck(K, [1.2, L - .95], r, tw, W / 2 - tw / 2 - .02, 'steel', [1.2]);
    return { wx: [1.2, L - .95], wz: W / 2 - tw / 2 - .02, r, rb: r, W, col: [.12, .22, .4] } },
  'truck-flat': K => { const L = 6.4, W = 2.2, r = .46, tw = .28; const x0 = cabOver(K, { L, W, cabH: 2.6 });
    chassis(K, .1, x0, W); // a steel tipper body
    const bl = x0 - .2, g = new THREE.Shape(); g.moveTo(0, 0); g.lineTo(bl, 0); g.lineTo(bl + .05, .95); g.lineTo(-.1, .95); g.lineTo(0, 0);
    const tb = new THREE.ExtrudeGeometry(g, { depth: W - .02, bevelEnabled: false }); tb.translate(.08, .92, -(W - .02) / 2); K.add(tb, { paint: true });
    K.box(bl - .1, .05, W - .2, { s: 'mud', at: [bl / 2 + .08, 1.62, 0] }); K.box(.4, .1, W - .02, { paint: true, at: [bl + .02, 1.92, 0] });
    for (let i = 1; i < 5; i++) for (const s of [1, -1]) K.box(.06, .9, .04, { paint: true, at: [.1 + i * bl / 5, 1.38, s * (W / 2)] });
    rearLights(K, .05, .72, W); guard(K, 1.15, r, W, 'black'); wheelsTruck(K, [1.15, L - 1.0], r, tw, W / 2 - tw / 2 - .02, 'steel', [1.15]);
    return { wx: [1.15, L - 1.0], wz: W / 2 - tw / 2 - .02, r, rb: r, W, col: [.85, .45, .08] } },
  'garbage-truck': K => { const L = 8.0, W = 2.45, r = .5, tw = .3; const x0 = cabOver(K, { L, W, cabH: 2.75, cabL: 2.0 });
    chassis(K, .4, x0, W); const bl = x0 - 1.4; sk(K, K.box(bl, 2.3, W - .05, { paint: true, at: [1.3 + bl / 2, .9 + 1.15, 0] }, .16)); skinBVH(K);
    sides(K, 1.3 + bl / 2, 1.95, bl / 2 - .3, .45, 'freight', { nu: 28, nv: 6 });
    // rear compactor hopper and its lift arms
    K.box(1.3, 2.5, W - .02, { s: 'dsteel', at: [.75, 2.0, 0] }, .1); K.box(.3, .9, W - .3, { s: 'black', at: [.05, 1.3, 0] });
    for (const s of [1, -1]) { K.tube([.3, .9, s * (W / 2 - .1)], [-.1, 2.6, s * (W / 2 - .1)], .06, { s: 'yellow' }); K.box(.08, .14, .3, { panel: 'tailA', at: [-.02, .9, s * (W / 2 - .2)] }) }
    K.box(.1, .3, W, { s: 'yellow', at: [-.05, .55, 0] });
    for (const z of [-.5, .5]) K.box(.04, .9, .06, { s: 'reflR', at: [.08, 2.6, z] });
    guard(K, 1.6, r, W, 'black'); wheelsTruck(K, [1.6, L - 1.15], r, tw, W / 2 - tw / 2 - .02, 'steel', [1.6]);
    return { wx: [1.6, L - 1.15], wz: W / 2 - tw / 2 - .02, r, rb: r, W, col: [.2, .42, .25] } },
  firetruck: K => { const L = 8.4, W = 2.5, r = .5, tw = .3; const x0 = cabOver(K, { L, W, cabH: 2.95, cabL: 2.7, crew: true });
    chassis(K, .3, x0, W); const bl = x0 - .2; sk(K, K.box(bl, 2.2, W - .02, { paint: true, at: [.2 + bl / 2, .82 + 1.1, 0] }, .08)); skinBVH(K);
    // roller shutters, a white band, the ladder on top
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const x = .55 + i * bl / 3 + bl / 6 - .2; K.box(bl / 3 - .18, 1.3, .02, { s: 'alu', at: [x, 1.75, s * (W / 2 + .004)] });
      for (let k = 0; k < 9; k++) K.box(bl / 3 - .2, .012, .024, { s: 'alud', at: [x, 1.15 + k * .14, s * (W / 2 + .006)] }) }
    sides(K, L / 2 + .2, 1.22, L / 2 - .4, .09, 'livFire', { nu: 40, nv: 2 });
    for (const s of [1, -1]) { K.tube([.1, 3.12, s * .45], [L - .4, 3.12, s * .45], .05, { s: 'alu' }); K.tube([.1, 3.32, s * .45], [L - .4, 3.32, s * .45], .04, { s: 'alu' }) }
    for (let x = .3; x < L - .5; x += .35) for (const y of [3.12, 3.32]) K.tube([x, y, -.45], [x, y, .45], .022, { s: 'alu' });
    K.box(.6, .25, 1.1, { s: 'dsteel', at: [L - .6, 3.0, 0] }); rearLights(K, .2, .78, W);
    guard(K, 1.8, r, W, 'black'); wheelsTruck(K, [1.8, L - 1.25], r, tw, W / 2 - tw / 2 - .02, 'steel', [1.8]);
    return { wx: [1.8, L - 1.25], wz: W / 2 - tw / 2 - .02, r, rb: r, W, col: [.72, .07, .06] } },
  // v35 city buses: four operators, four bodies. Doors are on the kerb side (-z); the driver sits on the right (+z).
  // Meridian Transit "Arc": 12 m low-floor electric. One sweep of glass from the windscreen along both sides, a battery fairing on
  // the roof, a white body over a skirt in the line's colour, and a lit strip under the windows.
  bus: K => { const L = 12.2, W = 2.55, H = 3.2, r = .5, tw = .3, y0 = .3, yw = 1.02, yt = 2.66;
    sk(K, K.box(L - .5, yw - y0, W, { s: 'white', at: [L / 2 - .15, (y0 + yw) / 2, 0] }, .1));
    sk(K, K.box(L - .9, .26, W + .02, { paint: true, at: [L / 2 - .25, y0 + .13, 0] }, .08));          // skirt in the line colour
    sk(K, K.box(L - .7, H - yt, W, { s: 'white', at: [L / 2 - .3, (yt + H) / 2, 0] }, .16));
    // the front: a raked nose that leans back from bumper to roof, almost all glass
    const nose = new THREE.Shape(); nose.moveTo(0, y0); nose.lineTo(.42, y0); nose.quadraticCurveTo(.62, y0 + .1, .6, .7); nose.lineTo(.46, yt - .05); nose.quadraticCurveTo(.4, H - .02, .1, H); nose.lineTo(0, H); nose.lineTo(0, y0);
    const ng = new THREE.ExtrudeGeometry(nose, { depth: W - .04, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 2, curveSegments: 6 }); ng.translate(L - .62, 0, -(W - .04) / 2); sk(K, K.add(ng, { s: 'white' }));
    K.add((() => { const g = new THREE.PlaneGeometry(2.0, W - .22); g.rotateY(Math.PI / 2); g.rotateZ(-.075); return g })(), { glass: true, at: [L - .08, 1.78, 0] });
    K.box(.04, .3, W - .3, { panel: 'dest', at: [L - .1, 2.92, 0], rot: [0, 0, -.1] });
    // one continuous band of glass down each side, no pillars showing
    K.box(L - 1.2, yt - yw, W - .08, { s: 'interior', at: [L / 2 - .45, (yw + yt) / 2, 0], solid: false });
    for (const sd of [1, -1]) { K.box(L - 1.25, yt - yw - .02, .02, { glass: true, at: [L / 2 - .48, (yw + yt) / 2, sd * (W / 2 + .004)] });
      K.box(L - 1.3, .035, .02, { s: 'headI', at: [L / 2 - .5, yw - .05, sd * (W / 2 + .012)] }) }             // lit strip under the windows
    // rear wall with a small window and the battery fairing on the roof
    sk(K, K.box(.36, H - y0 - .1, W, { s: 'white', at: [.18, (y0 + H) / 2 - .05, 0] }, .12)); K.box(.02, .55, W - .6, { glass: true, at: [-.004, 2.25, 0] });
    sk(K, K.box(L * .62, .32, W - .34, { s: 'alu', at: [L * .45, H + .16, 0] }, .15)); K.box(L * .62 - .2, .03, W - .3, { paint: true, at: [L * .45, H + .02, 0] });
    for (const x of [L * .3, L * .6]) K.box(.5, .06, W - .5, { s: 'black', at: [x, H + .33, 0] });
    // doors (kerb side): front double and middle double, each leaf glass in a slim black frame
    for (const dx of [L - 1.15, L * .47]) { K.box(1.26, 2.34, .03, { s: 'black', at: [dx, y0 + 1.17, -(W / 2 + .012)] });
      for (const o of [-.31, .31]) K.box(.56, 2.16, .02, { glass: true, at: [dx + o, y0 + 1.12, -(W / 2 + .03)] }) }
    for (let x = 1.1; x < L - 2.3; x += .8) for (const z of [.76, .32, -.32, -.76]) { if (z < 0 && Math.abs(x - L * .47) < .8) continue;
      K.box(.42, .1, .4, { s: 'seatb', at: [x, .9, z], solid: false }); K.box(.08, .55, .4, { s: 'seatb', at: [x - .2, 1.2, z], solid: false }) }
    K.box(.5, .32, W - .5, { s: 'dash', at: [L - .5, 1.05, 0], solid: false }); K.box(.45, .12, .45, { s: 'seat', at: [L - 1.1, .95, .6], solid: false });
    skinBVH(K); sides(K, L / 2 - .4, .66, L / 2 - 1.3, .16, 'livMer', { nu: 40, nv: 4 });
    for (const sd of [1, -1]) { decal(K, { frame: F.front(L + .3, .62, sd * (W / 2 - .42), .3, .045), panel: 'headD', nu: 8, nv: 3, pe: 4 });
      K.box(.06, .05, .9, { s: 'headI', at: [L + .02, .82, sd * .6] });
      K.tube([L - .3, 2.4, sd * (W / 2 - .05)], [L + .05, 2.45, sd * (W / 2 + .25)], .025, { s: 'black' }); K.box(.12, .28, .08, { s: 'black', at: [L + .08, 2.3, sd * (W / 2 + .28)] }, .02) }
    decal(K, { frame: F.front(L + .3, .45, 0, .13, .028), panel: 'plate3', nu: 6, nv: 2, pe: 12, off: .014 });
    rearLights(K, 0, .72, W); for (const sd of [1, -1]) K.box(.04, 1.4, .06, { panel: 'tailA', at: [-.02, 1.7, sd * (W / 2 - .06)] });
    for (const x of [2.8, L - 2.75]) guard(K, x, r, W, 'black');
    const wz = W / 2 - tw / 2 - .03; wheelsTruck(K, [2.8, L - 2.75], r, tw, wz, 'multi');
    return { wx: [2.8, L - 2.75], wz, r, rb: r, W, col: [.1, .45, .6] } },
  // Harbourlink "Tideline": a 14.5 m three-axle bus for the long harbour and airport runs. Squared off and tall, with the window line
  // rising towards the back like a wave, three doors, a black front mask and a white roof.
  'bus-tide': K => { const L = 14.5, W = 2.55, H = 3.35, r = .5, tw = .3, y0 = .32, yt = 2.72;
    const belt = x => 1.0 + (1 - x / L) * .28;                                                        // the window line rises towards the rear
    const side = new THREE.Shape(); side.moveTo(.1, y0); side.lineTo(L - .1, y0); side.lineTo(L, y0 + .15); side.lineTo(L, belt(L)); side.lineTo(0, belt(0)); side.lineTo(0, y0 + .15); side.lineTo(.1, y0);
    const sg = new THREE.ExtrudeGeometry(side, { depth: W, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); sg.translate(0, 0, -W / 2); sk(K, K.add(sg, { paint: true }));
    sk(K, K.box(L - .1, H - yt, W, { s: 'white', at: [L / 2, (yt + H) / 2, 0] }, .1));
    K.box(L - .5, yt - 1.0, W - .08, { s: 'interior', at: [L / 2, (1.0 + yt) / 2 + .05, 0], solid: false });
    for (const sd of [1, -1]) { // glass from the rising belt line up to the roof, cut into bays by slim pillars
      const gs = new THREE.Shape(); gs.moveTo(.4, belt(.4) + .02); gs.lineTo(L - .5, belt(L - .5) + .02); gs.lineTo(L - .5, yt - .02); gs.lineTo(.4, yt - .02); gs.lineTo(.4, belt(.4) + .02);
      const g = new THREE.ShapeGeometry(gs); g.translate(0, 0, sd * (W / 2 + .006)); if (sd < 0) g.rotateY(0); K.add(g, { glass: true });
      const g2 = g.clone(); g2.scale(1, 1, 1); g2.rotateY(Math.PI); g2.translate(L, 0, 0); if (sd > 0) K.add(g2, { glass: true });
      for (let x = 1.6; x < L - 1; x += 1.6) K.box(.07, yt - belt(x), .03, { s: 'black', at: [x, (yt + belt(x)) / 2, sd * (W / 2)] }) }
    // front: flat, upright, all glass inside a black mask, the destination sign above it
    K.box(.08, H - y0 - .1, W, { s: 'black', at: [L + .02, (y0 + H) / 2 - .05, 0] }, .03); K.box(.02, 1.9, W - .2, { glass: true, at: [L + .065, 1.82, 0] });
    K.box(.02, 1.9, .05, { s: 'black', at: [L + .07, 1.82, 0] }); K.box(.04, .3, W - .4, { panel: 'dest', at: [L + .07, 3.0, 0] });
    sk(K, K.box(.3, H - y0, W, { paint: true, at: [.15, (y0 + H) / 2, 0] }, .08)); K.box(.02, .7, W - .5, { glass: true, at: [-.004, 2.25, 0] });
    for (const dx of [L - 1.0, L * .55, L * .22]) { K.box(1.2, 2.3, .03, { s: 'black', at: [dx, y0 + 1.15, -(W / 2 + .012)] });
      for (const o of [-.29, .29]) K.box(.53, 2.12, .02, { glass: true, at: [dx + o, y0 + 1.12, -(W / 2 + .03)] }) }
    for (let x = .9; x < L - 2.2; x += .8) for (const z of [.76, .32, -.32, -.76]) { if (z < 0 && (Math.abs(x - L * .55) < .8 || Math.abs(x - L * .22) < .8)) continue;
      K.box(.42, .1, .4, { s: 'seat', at: [x, .95, z], solid: false }); K.box(.08, .55, .4, { s: 'seat', at: [x - .2, 1.25, z], solid: false }) }
    K.box(.5, .35, W - .4, { s: 'dash', at: [L - .45, 1.05, 0], solid: false });
    for (const x of [3.2, 6.8, 10.2]) K.box(1.8, .25, W - .6, { s: 'white', at: [x, H + .12, 0] }, .08);       // roof units
    skinBVH(K); sides(K, L / 2, .62, L / 2 - .9, .16, 'livHar', { nu: 48, nv: 4 });
    for (const sd of [1, -1]) { decal(K, { frame: F.front(L + .3, .66, sd * (W / 2 - .4), .3, .07), panel: 'headB', nu: 8, nv: 3, pe: 4 });
      K.tube([L - .2, 2.55, sd * (W / 2)], [L + .1, 2.6, sd * (W / 2 + .28)], .025, { s: 'black' }); K.box(.1, .36, .1, { s: 'black', at: [L + .12, 2.42, sd * (W / 2 + .3)] }, .02) }
    decal(K, { frame: F.front(L + .3, .45, 0, .13, .028), panel: 'plate4', nu: 6, nv: 2, pe: 12, off: .014 });
    rearLights(K, 0, .75, W); K.box(.04, .08, W - .3, { panel: 'tailA', at: [-.02, 2.85, 0] });
    const xs = [2.0, 3.3, L - 2.9]; guard(K, 2.65, r + .5, W, 'black'); guard(K, L - 2.9, r, W, 'black');
    const wz = W / 2 - tw / 2 - .03; wheelsTruck(K, xs, r, tw, wz, 'steel');
    return { wx: [2.65, L - 2.9], wz, r, rb: r, W, col: [.12, .36, .62] } },
  // Old Town Omnibus "Heritage Decker": an 11 m double-decker with a rounded roof, a cream band between the decks, a wide window
  // over the cab and the stair window behind the front door.
  'bus-deck': K => { const L = 11.0, W = 2.5, H = 4.25, r = .5, tw = .3, y0 = .32, yw1 = 1.0, yt1 = 2.0, yw2 = 2.42, yt2 = 3.6;
    sk(K, K.box(L, yw1 - y0, W, { paint: true, at: [L / 2, (y0 + yw1) / 2, 0] }, .1));
    sk(K, K.box(L, yw2 - yt1, W, { s: 'cream', at: [L / 2, (yt1 + yw2) / 2, 0] }, .04));
    // the roof: a half round over the upper deck
    const rf = new THREE.CylinderGeometry(W / 2, W / 2, L - .1, 20, 1, false, 0, Math.PI); rf.rotateZ(Math.PI / 2); rf.scale(1, (H - yt2) / (W / 2), 1); rf.translate(L / 2, yt2, 0); sk(K, K.add(rf, { paint: true }));
    K.box(L - .3, yt1 - yw1, W - .08, { s: 'interior', at: [L / 2, (yw1 + yt1) / 2, 0], solid: false }); K.box(L - .3, yt2 - yw2, W - .08, { s: 'interior', at: [L / 2, (yw2 + yt2) / 2, 0], solid: false });
    for (const sd of [1, -1]) { for (const [a, b] of [[yw1, yt1], [yw2, yt2]]) { K.box(L - .3, b - a - .02, .02, { glass: true, at: [L / 2, (a + b) / 2, sd * (W / 2 + .004)] });
        for (let x = .3; x < L; x += 1.4) K.box(.12, b - a, .03, { paint: true, at: [x, (a + b) / 2, sd * (W / 2)] }) } }
    // ends: upper front window wraps round, the cab window below, flat rear with the engine grille
    K.box(.06, H - y0 - .3, W, { paint: true, at: [L - .03, (y0 + H - .3) / 2, 0] }); K.box(.02, 1.15, W - .14, { glass: true, at: [L + .005, (yw2 + yt2) / 2, 0] });
    K.box(.02, .95, W - .2, { glass: true, at: [L + .005, 1.5, 0] }); K.box(.04, .28, W - .5, { panel: 'dest', at: [L + .01, 2.2, 0] });
    K.box(.06, H - y0 - .3, W, { paint: true, at: [.03, (y0 + H - .3) / 2, 0] }); K.box(.02, .9, W - .5, { glass: true, at: [-.004, (yw2 + yt2) / 2, 0] });
    decal(K, { frame: F.rear(-.3, .62, 0, .5, .14), panel: 'grilleT', nu: 10, nv: 4, pe: 6 });
    K.box(1.1, 2.3, .03, { s: 'black', at: [L - 1.4, y0 + 1.15, -(W / 2 + .012)] }); for (const o of [-.26, .26]) K.box(.48, 2.12, .02, { glass: true, at: [L - 1.4 + o, y0 + 1.12, -(W / 2 + .03)] });
    K.box(1.1, 2.1, .03, { s: 'black', at: [L * .45, y0 + 1.05, -(W / 2 + .012)] }); for (const o of [-.26, .26]) K.box(.48, 1.95, .02, { glass: true, at: [L * .45 + o, y0 + 1.02, -(W / 2 + .03)] });
    for (let x = .8; x < L - 1.4; x += .78) for (const z of [.72, .3, -.3, -.72]) { for (const y of [.95, 2.45]) { if (y < 2 && z < 0 && Math.abs(x - L * .45) < .7) continue;
        K.box(.42, .1, .4, { s: 'shirt3', at: [x, y, z], solid: false }); K.box(.08, .5, .4, { s: 'shirt3', at: [x - .2, y + .28, z], solid: false }) } }
    K.box(.5, .32, W - .5, { s: 'dash', at: [L - .45, 1.05, 0], solid: false });
    skinBVH(K); sides(K, L / 2, (yt1 + yw2) / 2, L / 2 - .5, (yw2 - yt1) / 2 - .02, 'livOld', { nu: 40, nv: 3 });
    for (const sd of [1, -1]) { decal(K, { frame: F.front(L + .3, .62, sd * (W / 2 - .38), .2, .08), panel: 'headC', nu: 8, nv: 4, pe: 4 });
      K.tube([L - .2, 1.9, sd * (W / 2)], [L + .1, 1.95, sd * (W / 2 + .25)], .025, { s: 'chrome' }); K.box(.08, .3, .14, { s: 'chrome', at: [L + .1, 1.8, sd * (W / 2 + .27)] }, .02) }
    K.box(.14, .14, W + .04, { s: 'chrome', at: [L + .02, .42, 0] }, .04);
    decal(K, { frame: F.front(L + .3, .3, 0, .13, .028), panel: 'plate0', nu: 6, nv: 2, pe: 12, off: .014 });
    rearLights(K, 0, 1.0, W);
    for (const x of [2.3, L - 2.25]) guard(K, x, r, W, 'black');
    const wz = W / 2 - tw / 2 - .03; wheelsTruck(K, [2.3, L - 2.25], r, tw, wz, 'steel', [2.3]);
    return { wx: [2.3, L - 2.25], wz, r, rb: r, W, col: [.55, .12, .14] } },
  // Campus Glide: an 8.4 m driverless shuttle for Tech Park. The same at both ends, wheels right at the corners, glass from the waist
  // to the roof, wide sliding doors in the middle and a sensor bar along the roof.
  'bus-glide': K => { const L = 8.4, W = 2.3, H = 2.95, r = .44, tw = .28, y0 = .26, yw = .95, yt = 2.62;
    sk(K, K.box(L - .9, yw - y0, W, { paint: true, at: [L / 2, (y0 + yw) / 2, 0] }, .12));
    sk(K, K.box(L - .9, H - yt, W, { s: 'white', at: [L / 2, (yt + H) / 2, 0] }, .14));
    for (const e of [1, -1]) { // the two ends: rounded capsules of glass over a painted chin
      const cx = L / 2 + e * (L / 2 - .45), cap = new THREE.CylinderGeometry(W / 2, W / 2, H - y0, 18, 1, false, e > 0 ? 0 : Math.PI, Math.PI);
      cap.scale(.45 / (W / 2), 1, 1); cap.translate(cx, (H + y0) / 2, 0); sk(K, K.add(cap, { s: 'white' }));
      const gl = new THREE.CylinderGeometry(W / 2 + .01, W / 2 + .01, yt - yw - .1, 18, 1, true, e > 0 ? .25 : Math.PI + .25, Math.PI - .5); gl.scale(.47 / (W / 2), 1, 1); gl.translate(cx, (yw + yt) / 2 + .05, 0); K.add(gl, { glass: true });
      for (const y of [.78, 2.7]) { const lb = new THREE.CylinderGeometry(W / 2 + .02, W / 2 + .02, .08, 18, 1, true, e > 0 ? .55 : Math.PI + .55, Math.PI - 1.1);  // a light bar round each end
        lb.scale(.48 / (W / 2), 1, 1); lb.translate(cx, y, 0); K.add(lb, { s: e > 0 ? 'headI' : 'tailI' }) }
      K.box(.04, .22, 1.0, { panel: 'dest', at: [cx + e * .36, 2.48, 0], rot: [0, e > 0 ? 0 : Math.PI, 0] }) }
    K.box(L - .9, yt - yw, W - .08, { s: 'interior', at: [L / 2, (yw + yt) / 2, 0], solid: false });
    for (const sd of [1, -1]) K.box(L - 1.0, yt - yw - .02, .02, { glass: true, at: [L / 2, (yw + yt) / 2, sd * (W / 2 + .004)] });
    // wide sliding doors in the middle of the kerb side, with a lit edge
    K.box(1.9, 2.3, .03, { s: 'black', at: [L / 2, y0 + 1.15, -(W / 2 + .012)] }); for (const o of [-.46, .46]) K.box(.88, 2.14, .02, { glass: true, at: [L / 2 + o, y0 + 1.12, -(W / 2 + .03)] });
    K.box(1.9, .03, .02, { s: 'blueL', at: [L / 2, y0 + 2.32, -(W / 2 + .03)] });
    // benches facing each other along the walls, as in a lounge
    for (const sd of [1, -1]) { K.box(L - 2.6, .1, .45, { s: 'seatb', at: [L / 2, .9, sd * .82], solid: false }); K.box(L - 2.6, .5, .08, { s: 'seatb', at: [L / 2, 1.2, sd * 1.04], solid: false }) }
    // the sensor bar: a low fairing with a spinning lidar dome at each end
    K.box(L - 2.2, .14, .6, { s: 'gloss', at: [L / 2, H + .07, 0] }, .06);
    for (const e of [1, -1]) { K.cyl(.15, .17, .2, 14, { s: 'gloss', at: [L / 2 + e * (L / 2 - 1.2), H + .2, 0] }); K.box(.06, .06, .3, { s: 'blueL', at: [L / 2 + e * (L / 2 - 1.2), H + .32, 0] }) }
    skinBVH(K); sides(K, L / 2, .6, L / 2 - 1.0, .16, 'livGlide', { nu: 32, nv: 4 });
    decal(K, { frame: F.front(L + .3, .45, 0, .13, .028), panel: 'plate2', nu: 6, nv: 2, pe: 12, off: .014 });
    const xs = [.95, L - .95]; for (const x of xs) guard(K, x, r, W, 'black');
    const wz = W / 2 - tw / 2 - .03; wheelsTruck(K, xs, r, tw, wz, 'multi');
    return { wx: xs, wz, r, rb: r, W, col: [.2, .55, .55] } },
  'tractor-shovel': K => { const r = .72, tw = .5, W = 2.4, wz = W / 2 - tw / 2;
    sk(K, K.box(2.2, 1.2, 1.9, { paint: true, at: [1.4, 1.55, 0] }, .12)); K.box(.06, .8, 1.6, { s: 'black', at: [.28, 1.6, 0] });
    for (let i = 0; i < 6; i++) K.box(.07, .04, 1.5, { s: 'dsteel', at: [.25, 1.3 + i * .12, 0] });
    // cab: glass all round on a frame
    const cx = 2.75; for (const [x, z] of [[cx - .55, .6], [cx - .55, -.6], [cx + .55, .6], [cx + .55, -.6]]) K.box(.08, 1.5, .08, { s: 'black', at: [x, 2.65, z] });
    K.box(1.3, .12, 1.4, { paint: true, at: [cx, 3.45, 0] }, .04); for (const s of [1, -1]) K.box(1.06, 1.36, .02, { glass: true, at: [cx, 2.65, s * .62] });
    K.box(.02, 1.36, 1.16, { glass: true, at: [cx + .58, 2.65, 0] }); K.box(.02, 1.36, 1.16, { glass: true, at: [cx - .58, 2.65, 0] });
    K.box(.45, .12, .45, { s: 'seat', at: [cx - .1, 2.2, 0], solid: false }); K.box(.1, .55, .45, { s: 'seat', at: [cx - .32, 2.45, 0], solid: false });
    K.box(2.0, .5, 1.4, { paint: true, at: [3.2, 1.25, 0] }, .08); // front frame
    for (const s of [1, -1]) { K.box(2.2, .25, .2, { paint: true, at: [4.6, 1.55, s * .62], rot: [0, 0, -.18] }, .04); K.tube([3.7, 1.2, s * .3], [4.6, 1.9, s * .3], .07, { s: 'chrome' }) }
    // bucket
    const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(.75, 0); bs.lineTo(.85, .12); bs.lineTo(.2, .2); bs.quadraticCurveTo(-.05, .5, .05, .95); bs.lineTo(-.08, .95); bs.quadraticCurveTo(-.2, .4, 0, 0);
    const bg = new THREE.ExtrudeGeometry(bs, { depth: W + .1, bevelEnabled: false }); bg.translate(5.15, .25, -(W + .1) / 2); K.add(bg, { s: 'dsteel' });
    K.box(.12, .1, .2, { s: 'amber', at: [cx, 3.56, 0] }); for (const s of [1, -1]) K.box(.04, .1, .2, { panel: 'tailA', at: [.28, 1.95, s * .75] });
    for (const x of [1.25, 3.85]) guard(K, x, r, W + .2, 'black');
    wheelsTruck(K, [1.25, 3.85], r, tw, wz, 'steel');
    return { wx: [1.25, 3.85], wz, r, rb: r, W, col: [.92, .62, .08] } },
  // two-wheelers: the frame is in atlas colours, the paint parts take the instance colour
  bike: K => { const r = .31, tw = .14; // a naked sport bike with its rider
    for (const x of [.33, 1.73]) addWheel(K, x, r, 0, { r, tw, style: 'multi', caliper: 'caliper' });
    K.tube([1.73, r, 0], [1.5, 1.02, 0], .028, { s: 'chrome' }, 8); K.tube([1.73, r, .07], [1.5, 1.02, .07], .022, { s: 'chrome' }); K.tube([1.73, r, -.07], [1.5, 1.02, -.07], .022, { s: 'chrome' });
    K.box(.56, .26, .3, { paint: true, at: [1.18, 1.0, 0], rot: [0, 0, -.18] }, .1); K.box(.7, .1, .26, { s: 'seatb', at: [.68, .95, 0], rot: [0, 0, .06] }, .04);
    K.box(.5, .18, .2, { paint: true, at: [.35, 1.0, 0], rot: [0, 0, .2] }, .06); K.box(.5, .3, .26, { s: 'dsteel', at: [1.05, .55, 0] }, .06);
    K.tube([.85, .5, 0], [.33, r, 0], .03, { s: 'dsteel' }); K.tube([.85, .55, .16], [.2, .6, .16], .05, { s: 'chrome' }, 10);
    K.box(.12, .14, .18, { panel: 'headB', at: [1.62, 1.0, 0], rot: [0, 0, -.3] }); K.box(.05, .05, .12, { panel: 'tailA', at: [.08, 1.04, 0] });
    K.tube([1.48, 1.08, -.34], [1.48, 1.08, .34], .016, { s: 'black' }); K.box(.4, .04, .12, { paint: true, at: [1.62, .66, 0], rot: [0, 0, .3] });
    rider(K, { hip: [.76, 1.06], knee: [1.18, .9], foot: [.9, .55], sh: [1.02, 1.5], hand: [1.44, 1.12, .32], head: [1.12, 1.72], shirt: 'jacket', legs: 'trouser', helm: 'helmb' });
    return { wx: [.33, 1.73], wz: .01, r, rb: r, W: .68, col: [.15, .15, .17] } },
  bike2: K => { const r = .29, tw = .12; // a maxi-scooter with its rider
    for (const x of [.33, 1.62]) addWheel(K, x, r, 0, { r, tw, style: 'alloy5', caliper: 'black' });
    K.tube([1.62, r, 0], [1.42, 1.0, 0], .03, { s: 'black' }, 8);
    K.box(.95, .5, .4, { paint: true, at: [.5, .66, 0], rot: [0, 0, .08] }, .14); K.box(.5, .1, .36, { paint: true, at: [1.05, .42, 0] }, .04);
    K.box(.22, .78, .46, { paint: true, at: [1.42, .78, 0], rot: [0, 0, -.32] }, .1); K.box(.16, .3, .3, { paint: true, at: [.05, .8, 0], rot: [0, 0, .5] }, .08);
    K.box(.5, .12, .3, { s: 'dsteel', at: [.55, .34, .08] }, .03);
    K.box(.72, .12, .34, { s: 'seatb', at: [.5, 1.0, 0] }, .05); K.box(.08, .4, .5, { glass: true, at: [1.55, 1.36, 0], rot: [0, 0, -.35] });
    K.box(.1, .1, .24, { panel: 'headC', at: [1.6, .98, 0], rot: [0, 0, -.4] }); K.box(.05, .06, .22, { panel: 'tailB', at: [.02, .92, 0] });
    K.tube([1.38, 1.18, -.34], [1.38, 1.18, .34], .016, { s: 'black' }); K.box(.42, .34, .38, { s: 'black', at: [.15, 1.2, 0] }, .06);
    rider(K, { hip: [.62, 1.1], knee: [1.05, 1.1], foot: [1.08, .62], sh: [.72, 1.62], hand: [1.34, 1.2, .32], head: [.84, 1.84], shirt: 'shirt2', legs: 'trouser', helm: 'helmw' });
    return { wx: [.33, 1.62], wz: .01, r, rb: r, W: .7, col: [.9, .9, .88] } },
  ebike: K => { const r = .34, tw = .055; // a cyclist on an e-bike with a delivery box
    for (const x of [.3, 1.36]) addWheel(K, x, r, 0, { r, tw, style: 'spoke', caliper: 'black' });
    const t = (a, b, rr = .022, s = 'p') => s === 'p' ? K.tube(a, b, rr, { paint: true }, 8) : K.tube(a, b, rr, { s }, 8);
    t([.3, r, 0], [.62, .38, 0]); t([.62, .38, 0], [1.22, .95, 0], .03); t([.62, .38, 0], [.55, .95, 0]); t([.55, .95, 0], [1.2, .98, 0]); t([.3, r, 0], [.55, .95, 0], .018);
    t([1.36, r, 0], [1.22, .95, 0], .02, 'black'); t([1.22, .95, 0], [1.2, 1.12, 0], .02, 'black'); t([1.15, 1.12, -.3], [1.2, 1.12, .3], .014, 'black');
    K.box(.36, .1, .1, { s: 'black', at: [.9, .66, 0], rot: [0, 0, .75] }, .03); K.box(.25, .06, .13, { s: 'seatb', at: [.52, 1.0, 0] }, .02);
    K.box(.48, .44, .4, { s: 'teal', at: [.18, 1.2, 0] }, .05); K.box(.32, .04, .36, { s: 'black', at: [.2, .95, 0] }); K.box(.06, .06, .1, { panel: 'headB', at: [1.24, 1.0, 0] }); K.box(.03, .05, .08, { panel: 'tailA', at: [-.07, 1.05, 0] });
    rider(K, { hip: [.55, 1.08], knee: [.85, .9], foot: [.68, .42], sh: [.86, 1.55], hand: [1.15, 1.14, .3], head: [1.0, 1.76], shirt: 'shirt3', legs: 'trouser', skin: 'skin2', helm: 'helmw', z0: .11 });
    return { wx: [.3, 1.36], wz: .01, r, rb: r, W: .62, col: [.1, .3, .55] } },
};
