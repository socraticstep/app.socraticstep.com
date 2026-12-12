// Passenger cars and other lofted bodies for Stacks City v23.
import { THREE, V, Veh, mono, loft, skinBVH, decal, F, addWheel, rider, RoundedBoxGeometry } from './lib.mjs';

// a common classifier for cars: glass, frames, pillars, valances, cladding
export function carCls(o) {
  return q => {
    const { x, lab, g, y, yb, j } = q;
    if (lab === 'b' || lab === 'w') return 'chassis';
    if (o.clad && (lab === 'c' || (lab === 'l' && y < yb + o.clad))) return 'black';
    if ((lab === 'l' || lab === 'c') && x > o.x1 - (o.valFx ?? .3) && y < yb + (o.valF ?? .12)) return 'black';
    if ((lab === 'l' || lab === 'c') && x < o.x0 + (o.valRx ?? .3) && y < yb + (o.valR ?? .09)) return o.diff || 'black';
    if (g > .012) {
      if (lab === 'r') {
        if (x >= o.xB - .005) return x > o.xA - .045 || x < o.xB + .025 ? 'black' : 'g';
        if (x <= o.xC + .005) return x < o.xD + .04 || x > o.xC - .025 ? 'black' : 'g';
        return o.roofS || 'p' }
      if (lab === 'rc') return o.pil || 'p';
      if (lab === 'gs') {
        if (x > o.wR && x < o.wF) { if (j === 12 || j === 16) return 'black'; if (x < o.wR + .028 || x > o.wF - .028) return 'black';
          for (const b of o.bp || []) if (Math.abs(x - b) < (o.bpw ?? .045)) return 'black'; for (const b of o.pp || []) if (Math.abs(x - b) < .05) return 'p'; return 'g' }
        return o.sail || 'p' }
    }
    if (o.extra) { const e = o.extra(q); if (e) return e }
    return 'p' }
}
// seats, dashboard, steering wheel (right-hand drive: the driver sits at +z)
export function cabin(K, { xDash, xF, xR, floor, belt, hw, dashH = .2, bench = true, wheelZ = .36, seatW = .5, front2 = true, seatTop }) {
  K.box(.45, dashH, hw * 2 - .12, { s: 'dash', at: [xDash - .2, belt - .02, 0], solid: false });
  K.box(.04, .05, .32, { s: 'black', at: [xDash - .4, belt + .05, wheelZ] });
  const sw = new THREE.TorusGeometry(.18, .022, 6, 18); K.add(sw, { s: 'black', rot: [0, Math.PI / 2, 0], at: [xDash - .5, belt + .02, wheelZ], solid: false });
  K.tube([xDash - .5, belt + .02, wheelZ], [xDash - .3, belt - .05, wheelZ], .025, { s: 'black', solid: false });
  K.box(.18, .1, .3, { panel: 'dashP', at: [xDash - .3, belt + .09, wheelZ - .05], rot: [0, 0, .4], solid: false });
  const top = seatTop ?? floor + 1.1, sh = Math.min(1, (top - floor - .25) / .85), seat = (x, z, w) => { K.box(.5, .12, w, { s: 'seat', at: [x, floor + .32 * sh, z], solid: false }); K.box(.12, .58 * sh, w * .95, { s: 'seat', at: [x - .3, floor + .3 * sh + .29 * sh, z], rot: [0, 0, .18], solid: false });
    K.box(.1, .16, w * .5, { s: 'seat', at: [x - .36, floor + .3 * sh + .62 * sh, z], rot: [0, 0, .12], solid: false }) };
  for (const z of front2 ? [-wheelZ, wheelZ] : [wheelZ]) seat(xF, z, seatW);
  if (xR != null) { if (bench) seat(xR, 0, hw * 2 - .3); else for (const z of [-wheelZ, wheelZ]) seat(xR, z, seatW) }
  K.box(Math.max(.3, xF - (xR ?? xF - .6) - .1), .2, .18, { s: 'dash', at: [xF + .1, floor + .2, 0], solid: false });
}

// lamps, plates, grille and other surface details, shared by cars
function frontLamps(K, b, { y, hv, panel, az, t0 = -.42, t1 = .55, slope = 0, taper = 0, ax }) { for (const side of [1, -1]) decal(K, { frame: F.wrap(1, side, ax, az, y, hv, t0, t1, slope, taper), panel, nu: 10, nv: 4, pe: 3.2 }) }
function rearLamps(K, b, { y, hv, panel, az, t0 = -.5, t1 = .5, slope = 0, taper = 0, ax }) { for (const side of [1, -1]) decal(K, { frame: F.wrap(-1, side, ax, az, y, hv, t0, t1, slope, taper), panel, nu: 10, nv: 4, pe: 3.2 }) }
export function mirrors(K, x, y, hw, { paint = true } = {}) {
  for (const side of [1, -1]) { const z = side * (hw + .1);
    K.box(.1, .11, .2, { paint, s: paint ? undefined : 'gloss', at: [x, y, z] }, .04); K.box(.012, .08, .16, { s: 'mirror', at: [x - .052, y, z] });
    K.box(.06, .03, .12, { s: 'black', at: [x + .01, y - .04, side * (hw + .01)] }) } }
export function plate(K, end, x, y, k = 0, off = .009) { decal(K, { frame: end > 0 ? F.front(x, y, 0, .26, .055) : F.rear(x, y, 0, .26, .055), panel: 'plate' + k, nu: 6, nv: 2, pe: 12, off }) }

// ---------- lofted road cars ----------
// One body for every car: o gives the main stations (x from the rear bumper) and heights; defaults are a mid-size sedan.
// xD: base of the rear glass, xC: rear end of the roof, xB: front end of the roof, xA: base of the windscreen.
export function carBody(K, o = {}) {
  const L = o.L ?? 4.78, W = o.W ?? 1.86, r = o.r ?? .35, tw = o.tw ?? .225, xr = o.xr ?? 1.0, wb = o.wb ?? 2.82, xf = xr + wb, wz = o.wz ?? (W / 2 - tw / 2 - .015);
  const xD = o.xD ?? 1.1, xC = o.xC ?? 1.66, xB = o.xB ?? 3.12, xA = o.xA ?? 3.8, roofH = o.roofH ?? 1.45, beltR = o.beltR ?? 1.02, cowl = o.cowl ?? .99;
  const nose = o.nose ?? .52, hood = o.hood ?? .91, deck = o.deck ?? .99, tail = o.tail ?? .62;
  const belt = mono(o.beltPts ?? [[0, tail], [.04, tail + .2], [.14, deck - .075], [.32, deck - .015], [Math.min(.62, xD - .05), deck], [xD, beltR], [(xD + xA) / 2, (beltR + cowl) / 2 + .005], [xA, cowl], [xA + .4, hood], [L - .4, hood - .11], [L - .14, hood - .18], [L - .04, nose + .14], [L, nose]]);
  belt.pts = [[xD], [xA]];
  const rs = o.roofPts ?? [[xD, beltR], [xD + (xC - xD) * .35, beltR + (roofH - beltR) * .4], [xD + (xC - xD) * .68, beltR + (roofH - beltR) * .78], [xC, roofH - .03], [(xC + xB) / 2, roofH], [xB, roofH - .015], [xB + (xA - xB) * .3, roofH - (roofH - cowl) * .2], [xB + (xA - xB) * .66, roofH - (roofH - cowl) * .6], [xA, cowl]];
  const roof = mono(rs);
  const cl = o.clear ?? .2, bot = mono(o.botPts ?? [[0, tail - .18], [.08, cl + .13], [.28, cl + .06], [.75, cl], [L - .8, cl], [L - .3, cl + .05], [L - .07, cl + .12], [L, nose - .12]]);
  const bp = o.bp === undefined ? [xD + (xA - xD) * .5] : o.bp;
  const S = { x0: 0, x1: L, W, endF: o.endF ?? .34, endR: o.endR ?? .28, pe: o.pe ?? 2.8, taperF: .025, taperR: .02, bot, belt, roof, tumble: o.tumble ?? .2, crown: o.crown ?? .04, sr: .07, shDrop: .065, rc: o.rc ?? .085,
    arches: [{ x: xr, y: r, R: r + .055 }, { x: xf, y: r, R: r + .055 }], zIn: wz - tw / 2 - .05,
    cls: carCls({ x0: 0, x1: L, xA, xB, xC, xD, clad: o.clad ?? 0, valF: o.valF ?? 0, valR: o.valR ?? 0, wF: xA - .02, wR: o.wR ?? xC + .02, bp, roofS: o.roofS, pil: o.pil, sail: o.sail, extra: o.extra }),
    lines: o.lines ?? [{ x: xA - .06, y0: cl + .12, y1: cowl - .03, zmin: W / 2 - .2 }, ...bp.map(x => ({ x, y0: cl + .12, y1: beltR, zmin: W / 2 - .2 })), ...(o.doors === 2 ? [] : [{ x: o.rdx ?? xC + .04, y0: cl + .2, y1: beltR, zmin: W / 2 - .2 }]),
      { x: L - .34, y0: hood - .2, y1: 1.3, zmin: 0 }, ...(o.hatch ? [{ x: xD - .02, y0: tail, y1: 2.6, zmin: 0, zmax: W / 2 - .12 }] : [{ x: .2, y0: tail + .06, y1: 1.3, zmin: 0, zmax: W / 2 - .12 }, { x: xD + .05, y0: deck - .1, y1: beltR + .1, zmin: 0, zmax: W / 2 - .12 }])],
    xs: [xA - .045, xB + .025, xD + .04, xC - .025, xC + .02, xA - .02, ...(o.xs || [])], liner: { x0: xD - .02, x1: xA + .02 } };
  loft(K, S);
  K.meta = { L, W, xr, xf, r, tw, wz, xA, xB, xC, xD, cowl, belt, roofH, beltR, hood, nose, deck, tail, cl };
  return S;
}
// lamps, grille, plates, handles, mirrors, wipers, cabin and wheels for a carBody
export function carDetails(K, S, o = {}) {
  const { L, W, xr, xf, r, tw, wz, xA, xC, xD, cowl, roofH, beltR, hood, nose, deck, tail, cl } = K.meta;
  skinBVH(K);
  const hy = o.headY ?? (nose + (hood - nose) * .62), ty = o.tailY ?? (tail + (deck - tail) * .78);
  frontLamps(K, S, { ax: L - .46, az: W / 2 - .46, y: hy, hv: o.headH ?? .068, panel: o.headP || 'headA', t0: -.5, t1: .78, slope: .018, taper: .3 });
  rearLamps(K, S, { ax: .36, az: W / 2 - .36, y: ty, hv: o.tailH ?? .05, panel: o.tailP || 'tailA', t0: -.62, t1: .55, slope: -.01 });
  if (o.lightBar !== false) decal(K, { frame: F.rear(-.1, ty + .03, 0, W / 2 - .3, .012), s: 'tailI', nu: 12, nv: 1, pe: 20, off: .007 });
  if (o.drl) decal(K, { frame: F.front(L + .1, hy + .065, 0, W / 2 - .32, .008), s: 'headI', nu: 12, nv: 1, pe: 20, off: .007 });
  const gy = o.grilleY ?? (nose + .07), gh = o.grilleH ?? .07;
  if (o.grille !== false) decal(K, { frame: F.front(L + .1, gy, 0, o.grilleW ?? .4, gh), panel: o.grille || 'grilleH', nu: 10, nv: 3, pe: 5 });
  decal(K, { frame: F.front(L + .1, cl + .17, 0, W / 2 - .33, .05), panel: 'intake', nu: 12, nv: 2, pe: 6 });
  for (const side of [1, -1]) decal(K, { frame: F.front(L + .1, cl + .19, side * (W / 2 - .2), .07, .025), s: 'amber', nu: 3, nv: 1, pe: 4 });
  plate(K, 1, L + .1, o.plateF ?? (cl + .25), o.pk ?? 0, .014); plate(K, -1, -.1, o.plateR ?? (tail + .02), o.pk ?? 0);
  const hx = o.handles ?? (o.doors === 2 ? [xC + .25] : [(o.bp ?? (xD + (xA - xD) * .5)) + .25, (o.rdx ?? xC + .04) + .22]);
  for (const x of hx) for (const side of [1, -1]) decal(K, { frame: F.side(x, beltR - .1, side, .065, .014), s: o.handleS || 'chrome', nu: 3, nv: 1, pe: 4, off: .008 });
  mirrors(K, xA - .14, cowl + .09, S.hw(xA - .14) - .04, { paint: o.mirrorPaint ?? true });
  K.tube([xA - .05, cowl + .01, .05], [xA - .12, cowl + .015, W / 2 - .3], .008, { s: 'black' }); K.tube([xA - .05, cowl + .01, -(W / 2 - .32)], [xA - .12, cowl + .015, -.02], .008, { s: 'black' });
  if (o.fin !== false) K.box(.12, .04, .05, { s: 'black', at: [xD + .6, roofH + .02, 0] });
  if (o.exhaust) K.cyl(.035, .035, .12, 10, { s: 'chrome', at: [.12, cl + .07, -(W / 2 - .38)], rot: [0, 0, Math.PI / 2] });
  cabin(K, { xDash: xA - .05, xF: o.seatF ?? (xA - 1.02), xR: o.seatR === null ? null : (o.seatR ?? Math.max(xD + .82, xA - 1.88)), floor: cl + .06, belt: cowl, hw: W / 2 - .1, seatW: o.seatW ?? .5, front2: true, bench: o.bench ?? true, seatTop: roofH - .1 });
  for (const x of [xr, xf]) for (const z of [-wz, wz]) addWheel(K, x, r, z, { r, tw, style: o.wheel || 'alloy5', caliper: o.caliper || 'caliper' });
  return { wx: [xr, xf], wz, r, rb: r, W };
}
