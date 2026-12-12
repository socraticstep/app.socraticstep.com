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
  bus: K => { const L = 12.0, W = 2.55, H = 3.1, r = .5, tw = .3, y0 = .32, yw = 1.08, yt = 2.62;
    // lower body and roof in paint; glass band between with black pillars; front and rear walls
    sk(K, K.box(L - .02, yw - y0, W, { paint: true, at: [L / 2, (y0 + yw) / 2, 0] }, .12)); sk(K, K.box(L - .02, H - yt, W, { paint: true, at: [L / 2, (yt + H) / 2, 0] }, .14));
    K.box(L - .5, yt - yw, W - .06, { s: 'interior', at: [L / 2 - .1, (yw + yt) / 2, 0], sc: [1, 1, 1], solid: false });
    for (const s of [1, -1]) K.box(L - .6, yt - yw - .04, .02, { glass: true, at: [L / 2 - .05, (yw + yt) / 2, s * (W / 2 + .002)] });
    for (let x = .4; x < L - .5; x += 1.25) for (const s of [1, -1]) K.box(.1, yt - yw, .03, { s: 'black', at: [x, (yw + yt) / 2, s * (W / 2 - .005)] });
    K.box(.06, H - y0 - .05, W, { s: 'black', at: [L - .03, (y0 + H) / 2, 0] }, .02); K.box(.02, 1.85, W - .16, { glass: true, at: [L + .005, 1.85, 0] });
    K.box(.04, .26, 1.4, { panel: 'dest', at: [L + .01, 2.88, 0] });
    sk(K, K.box(.4, 2.3, W, { paint: true, at: [.2, y0 + 1.15, 0] }, .1)); K.box(.02, .7, W - .4, { glass: true, at: [-.003, 2.2, 0] });
    // doors on the kerb side (-z): front and middle, glass leaves with black frames
    for (const dx of [L - 1.05, L * .48]) { K.box(1.2, 2.3, .03, { s: 'black', at: [dx, .32 + 1.15, -(W / 2 + .01)] }); for (const o of [-.29, .29]) K.box(.52, 2.1, .02, { glass: true, at: [dx + o, .32 + 1.12, -(W / 2 + .03)] }) }
    // seats seen through the windows
    for (let x = 1.0; x < L - 2.2; x += .82) for (const z of [.75, .3, -.3, -.75]) { if (z < 0 && Math.abs(x - L * .48) < .8) continue;
      K.box(.42, .1, .4, { s: 'seatb', at: [x, .95, z], solid: false }); K.box(.08, .55, .4, { s: 'seatb', at: [x - .2, 1.25, z], solid: false }) }
    K.box(.5, .35, W - .4, { s: 'dash', at: [L - .45, 1.05, 0], solid: false });
    skinBVH(K); sides(K, L / 2, .7, L / 2 - .7, .2, 'livBus', { nu: 40, nv: 4 });
    for (const s of [1, -1]) { decal(K, { frame: F.front(L + .3, .66, s * (W / 2 - .35), .22, .06), panel: 'headA', nu: 8, nv: 3, pe: 4 }); K.box(.08, .9, .14, { s: 'black', at: [L + .1, 2.1, s * (W / 2 + .1)] }) }
    decal(K, { frame: F.front(L + .3, .45, 0, .13, .028), panel: 'plate3', nu: 6, nv: 2, pe: 12, off: .014 });
    rearLights(K, 0, .7, W); for (const x of [3.5, 7.0]) K.box(1.6, .22, 1.6, { paint: true, at: [x, H + .1, 0] }, .08);
    const wz = W / 2 - tw / 2 - .03; wheelsTruck(K, [2.75, L - 2.7], r, tw, wz, 'steel');
    return { wx: [2.75, L - 2.7], wz, r, rb: r, W, col: [.1, .45, .6] } },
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
