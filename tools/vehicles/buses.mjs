// v37 city buses: four operators, four lofted bodies. Each is built the same way as the cars (cross sections lofted along the bus,
// rounded in plan and section, real wheel arches, flush glass), so they read as designed vehicles rather than boxes.
// Doors are on the kerb side (-z); the front of every bus is at x = L.
import { THREE, V, decal, F, addWheel, skinBVH, loft, mono } from './lib.mjs';

const sides = (K, x, y, hu, hv, o) => { for (const s of [1, -1]) decal(K, { frame: F.side(x, y, s, hu, hv, o.slope || 0), panel: o.panel, s: o.s, nu: o.nu ?? 24, nv: o.nv ?? 3, pe: o.pe ?? 12, off: o.off ?? .008 }) };
const wheels = (K, xs, r, tw, wz, style) => { for (const x of xs) for (const z of [-wz, wz]) addWheel(K, x, r, z, { r, tw, style, caliper: 'black' }) };
const rows = (K, x0, x1, step, y, sw, skip = () => false, zs = [.78, .34, -.34, -.78]) => { for (let x = x0; x < x1; x += step) for (const z of zs) { if (skip(x, z)) continue;
  K.box(.44, .1, .42, { s: sw, at: [x, y, z], solid: false }); K.box(.08, .58, .42, { s: sw, at: [x - .21, y + .3, z], solid: false }) } };
// a kerb-side door: slim black frame with two glass leaves; ty follows a slight tumble
const door = (K, x, y0, w, h, W, o = {}) => { const a = o.tilt ?? 0, z0 = -(W / 2 + (o.dz ?? .006)), z = y => z0 + Math.sin(a) * (y - y0), rot = [a, 0, 0];
  K.box(w + .08, h + .06, .02, { s: 'black', at: [x, y0 + h / 2, z(y0 + h / 2)], rot });
  for (const k of [-1, 1]) K.box(w / 2 - .05, h - .08, .02, { glass: true, at: [x + k * w / 4, y0 + h / 2 - .02, z(y0 + h / 2) - .012], rot });
  K.box(.02, h - .1, .03, { s: 'black', at: [x, y0 + h / 2, z(y0 + h / 2) - .014], rot });
  if (o.lit) K.box(w, .03, .025, { s: o.lit, at: [x, y0 + h + .01, z(y0 + h) - .015], rot }) };
// camera mirror on a short arm (the modern kind)
const camArm = (K, x, y, W, s, sw = 'black') => { K.tube([x - .25, y, s * (W / 2 - .06)], [x + .02, y + .05, s * (W / 2 + .2)], .028, { s: sw }); K.box(.16, .12, .1, { s: sw, at: [x + .06, y + .02, s * (W / 2 + .24)] }, .03);
  K.box(.012, .06, .05, { s: 'blueL', at: [x + .14, y + .02, s * (W / 2 + .24)] }) };
// the shared body: o.beltPts (bottom of the glass), o.roofPts, o.botPts, plan rounding endF/endR with exponent pe, and a classifier
function body(K, o) {
  const { L, W, r, tw } = o, belt = mono(o.beltPts), roof = mono(o.roofPts), bot = mono(o.botPts), wz = W / 2 - tw / 2 - .035;
  const S = { x0: 0, x1: L, W, endF: o.endF, endR: o.endR, pe: o.pe, taperF: 0, taperR: 0, bot, belt, roof, tumble: o.tumble ?? .03, crown: o.crown ?? .05, sr: o.sr ?? .035, shDrop: o.shDrop ?? .02, rc: o.rc ?? .18,
    arches: o.arches, zIn: wz - tw / 2 - .06, cls: q => o.cls(q, belt, roof), lines: o.lines || [], xs: o.xs || [], liner: { x0: .25, x1: L - .25, s: 'interior' }, ds: o.ds ?? .14 };
  if (o.hw) S.hw = o.hw;
  loft(K, S);
  K.box(L - 1.0, .04, W - .3, { s: 'interior', at: [L / 2, (o.floor ?? .42), 0], solid: false });                    // the cabin floor
  return { S, belt, roof, bot, wz };
}
// common parts of every classifier
const base = q => (q.lab === 'b' || q.lab === 'w') ? 'chassis' : null;

export const BUSES = {
  // Meridian Transit "Arc": 12.2 m electric for the airport and crosstown lines. Drawn like a tram on tyres: one soft, rounded body,
  // a tall wraparound windscreen with the top edge domed into the roof, a long ribbon of flush glass, the rear wheels half hidden
  // behind spats, a light band that runs round the nose, and a low battery crown on the roof. White, with a skirt and a window
  // surround in the line's colour.
  bus: K => { const L = 12.2, W = 2.55, H = 3.25, r = .5, tw = .3, wx = [2.8, L - 2.75];
    const win = x => x > 1.0 && x < L - 1.0, pil = x => [3.4, 5.6, 7.6].some(p => Math.abs(x - p) < .045);
    const { S, belt, roof, wz } = body(K, { L, W, r, tw, endF: .62, endR: .5, pe: 3.0, tumble: .025, crown: .07, rc: .34,
      botPts: [[0, .62], [.2, .4], [.6, .32], [L - .6, .32], [L - .2, .4], [L, .6]],
      beltPts: [[0, 1.42], [.5, 1.3], [1.5, 1.22], [L - 2.05, 1.22], [L - 1.2, 1.02], [L - .5, .86], [L - .12, .8], [L, .78]],
      roofPts: [[0, H - .3], [.3, H - .06], [.8, H], [L - 1.1, H], [L - .55, H - .06], [L - .2, H - .3], [L, H - .62]],
      arches: [{ x: wx[0], y: .08, R: .78 }, { x: wx[1], y: r, R: r + .07 }],
      cls: (q, belt, roof) => { const b = base(q); if (b) return b; const { x, y, lab, j, yb } = q;
        if ((lab === 'c' || lab === 'l') && y < .66) return 'p';                                          // line-colour skirt
        if (lab === 'l' || lab === 's' || lab === 'c') return 'white';
        if (lab === 'gs') { const yl = belt(x), yt = (x > L - 1.3 ? roof(x) - .28 : 2.82);
          if (y < yl + .07) return 'p';                                                              // window sill in line colour
          if (x > L - .9) return y < yt ? 'g' : 'black';                                                // windscreen, sign band above
          if (x < .4) return y > 1.75 && y < 2.75 ? 'g' : 'white';                                        // rear window
          if (!win(x)) return 'white';
          if (y > yt + .05) return 'white'; if (y > yt - .04) return 'black'; if (pil(x)) return 'black'; return 'g' }
        if (lab === 'rc' || lab === 'r') return 'white';
        return 'white' } });
    // the roof crown: a low, rounded battery housing with a line-colour edge
    const crown = new THREE.Shape(); crown.moveTo(0, 0); crown.lineTo(L * .58, 0); crown.quadraticCurveTo(L * .58 + .5, 0, L * .58 + .7, .05); crown.lineTo(L * .58 + .2, .28); crown.lineTo(.35, .3); crown.quadraticCurveTo(-.15, .3, -.25, .1); crown.lineTo(0, 0);
    const cg = new THREE.ExtrudeGeometry(crown, { depth: W - .7, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 3, curveSegments: 6 }); cg.translate(L * .22, H + .02, -(W - .7) / 2); K.skin.push(K.add(cg, { s: 'white' }));
    K.box(L * .58 + .4, .035, W - .55, { paint: true, at: [L * .22 + L * .29 + .1, H + .05, 0] }, .015);
    K.box(.5, .02, .3, { s: 'black', at: [L * .55, H + .41, 0] });
    door(K, L - 1.25, .34, 1.22, 2.34, W, { lit: 'headI', tilt: .012 }); door(K, 6.55, .34, 1.22, 2.34, W, { lit: 'headI', tilt: .012 });
    rows(K, 1.2, L - 2.3, .8, .82, 'seatb', (x, z) => z < 0 && Math.abs(x - 6.55) < .8);
    K.box(.5, .34, W - .5, { s: 'dash', at: [L - .55, 1.0, 0], solid: false }); K.box(.45, .12, .45, { s: 'seat', at: [L - 1.25, .9, .62], solid: false });
    K.box(.04, .26, W - .5, { panel: 'dest', at: [L - .48, H - .48, 0], rot: [0, 0, -.25] });                    // sign behind the glass
    skinBVH(K);
    sides(K, L / 2 - .3, .86, L / 2 - 1.6, .15, { panel: 'livMer', nu: 40, nv: 4 });
    sides(K, L / 2 - .2, belt(L / 2) - .1, L / 2 - 1.5, .012, { s: 'headI', nu: 30, nv: 1, pe: 20 });             // lit line under the glass
    // the nose: a light band wrapping round both front corners, lamps at its ends, and the plate
    for (const s of [1, -1]) { decal(K, { frame: F.wrap(1, s, L - .62, W / 2 - .62, .68, .022, -.05, 1.2), s: 'headI', nu: 18, nv: 1, pe: 20, off: .007 });
      decal(K, { frame: F.front(L + .3, .56, s * (W / 2 - .45), .26, .05), panel: 'headD', nu: 8, nv: 3, pe: 4 });
      decal(K, { frame: F.wrap(-1, s, .5, W / 2 - .5, 1.55, .62, .55, .95), s: 'tailI', nu: 6, nv: 10, pe: 10, off: .007 });  // tall, slim rear light blades
      camArm(K, L - .35, 2.55, W, s) }
    decal(K, { frame: F.front(L + .3, .4, 0, .2, .042), panel: 'plate3', nu: 6, nv: 2, pe: 12, off: .014 });
    decal(K, { frame: F.rear(-.3, .7, 0, W / 2 - .7, .06), panel: 'tailA', nu: 12, nv: 2, pe: 8 });
    decal(K, { frame: F.rear(-.3, .5, 0, .2, .042), panel: 'plate3', nu: 6, nv: 2, pe: 12, off: .014 });
    wheels(K, wx, r, tw, wz, 'aero');
    return { wx, wz, r, rb: r, W, col: [.1, .45, .6] } },

  // Harbourlink "Tideline": a 14.5 m three-axle bus for the long harbour and airport runs, drawn like a fast coach: a wedge whose
  // window line falls from the tall rear to a raked, chamfered windscreen, a black mask across the nose with a split light line,
  // flat faceted corners instead of curves, and a solid colour body with a white roof.
  'bus-tide': K => { const L = 14.5, W = 2.55, H = 3.4, r = .5, tw = .3, wx = [2.0, 3.32, L - 2.9];
    const yt = 2.86, pil = x => { for (let p = 1.6; p < L - 2; p += 1.55) if (Math.abs(x - p) < .05) return true; return false };
    const { belt, roof, wz } = body(K, { L, W, r, tw, endF: .48, endR: .3, pe: 1.45, tumble: .04, crown: .04, rc: .14, sr: .05,
      botPts: [[0, .7], [.15, .42], [.5, .34], [L - .5, .34], [L - .25, .42], [L, .62]],
      beltPts: [[0, 1.6], [.3, 1.56], [2.5, 1.5], [L - 3.4, 1.16], [L - 1.6, 1.08], [L - .55, 1.04], [L - .3, .98], [L - .1, .86], [L, .72]],
      roofPts: [[0, H - .3], [.2, H - .04], [.5, H], [L - 1.6, H], [L - 1.32, H - .14], [L - 1.1, H - .6], [L - .8, H - 1.4], [L - .56, 1.55], [L - .46, 1.04]],
      arches: wx.map(x => ({ x, y: r, R: r + .07 })),
      cls: (q, belt, roof) => { const b = base(q); if (b) return b; const { x, y, lab, yb } = q;
        if (x > L - .46 && (lab === 'l' || lab === 's') && y > .62) return 'gloss';                           // black mask across the nose
        if ((lab === 'c' || lab === 'l') && y < .5) return 'black';
        if (lab === 'l' || lab === 's' || lab === 'c') return 'p';
        if (lab === 'gs') { const yl = belt(x);
          if (x > L - 1.6) return y > roof(x) - .2 ? 'black' : y < yl + .05 ? 'black' : 'g';                  // wrap of the windscreen
          if (x < .35) return y > 2.05 && y < 3.0 ? 'g' : 'white';
          if (y < yl + .03) return 'black';
          if (y > yt + .06) return 'white'; if (y > yt - .02) return 'black'; if (pil(x)) return 'black'; return 'g' }
        if (lab === 'rc' || lab === 'r') { if (x > L - 1.6) return x > L - .49 ? 'black' : 'g'; return 'white' }
        return 'p' } });
    // roof: three low fairings, stepped, with a rear spoiler lip
    for (const [x, l] of [[2.6, 2.6], [6.1, 2.0], [9.2, 1.6]]) K.box(l, .22, W - .8, { s: 'white', at: [x, H + .1, 0] }, .1);
    K.box(.45, .08, W - .3, { s: 'gloss', at: [.25, H + .04, 0] }, .03);
    door(K, L - 1.68, .36, 1.04, 2.32, W, { lit: 'amber', tilt: .016 }); door(K, L * .55, .36, 1.16, 2.32, W, { lit: 'amber', tilt: .016 }); door(K, L * .22, .36, 1.16, 2.32, W, { lit: 'amber', tilt: .016 });
    rows(K, 1.0, L - 2.2, .82, .86, 'seat', (x, z) => z < 0 && (Math.abs(x - L * .55) < .8 || Math.abs(x - L * .22) < .8));
    K.box(.45, .3, W - .4, { s: 'dash', at: [L - .78, .92, 0], solid: false });
    K.box(.04, .28, W - .6, { panel: 'dest', at: [L - 1.55, H - .25, 0], rot: [0, 0, -.5] });
    skinBVH(K);
    // the livery band follows the falling window line
    sides(K, L / 2, .78, L / 2 - 1.0, .15, { panel: 'livHar', nu: 48, nv: 4 });
    for (const s of [1, -1]) {
      decal(K, { frame: F.front(L + .3, .84, s * (W / 2 - .38), .34, .028), s: 'headI', nu: 10, nv: 1, pe: 20, off: .008 });   // split light line
      decal(K, { frame: F.front(L + .3, .66, s * (W / 2 - .42), .28, .07), panel: 'headB', nu: 8, nv: 3, pe: 4 });
      decal(K, { frame: F.wrap(-1, s, .3, W / 2 - .3, 1.35, .7, .25, 1.2), s: 'tailI', nu: 8, nv: 8, pe: 12, off: .007 });  // tall corner lamps
      decal(K, { frame: F.rear(-.3, .78, s * (W / 2 - .6), .2, .05), panel: 'tailB', nu: 6, nv: 2, pe: 8 });
      camArm(K, L - 1.3, 2.75, W, s) }
    decal(K, { frame: F.front(L + .3, .44, 0, .2, .042), panel: 'plate4', nu: 6, nv: 2, pe: 12, off: .014 });
    decal(K, { frame: F.rear(-.3, .55, 0, .2, .042), panel: 'plate4', nu: 6, nv: 2, pe: 12, off: .014 });
    decal(K, { frame: F.rear(-.3, 3.12, 0, W / 2 - .45, .025), s: 'tailI', nu: 12, nv: 1, pe: 20, off: .007 });
    wheels(K, wx, r, tw, wz, 'steel');
    return { wx: [2.65, L - 2.9], wz, r, rb: r, W, col: [.12, .36, .62] } },

  // Old Town Omnibus "Heritage Decker": an 11 m double-decker. A soft, round front and back, a cream band between the decks, deep
  // windows that wrap round the corners of the upper deck, and a glass ribbon over the stairs behind the front door, so the
  // staircase shows from the street. Chrome bumper and mirrors, round-cornered lamps, the line's colour all over.
  'bus-deck': K => { const L = 11.0, W = 2.5, H = 4.3, r = .5, tw = .3, wx = [2.3, L - 2.3];
    const y1 = 1.12, t1 = 2.02, b2 = 2.46, t2 = 3.74, pil = x => [1.3, 2.7, 4.1, 5.5, 6.9].some(p => Math.abs(x - p) < .055);
    const { belt, roof, wz } = body(K, { L, W, r, tw, endF: .9, endR: .7, pe: 2.6, tumble: .02, crown: .08, rc: .42,
      botPts: [[0, .62], [.2, .38], [.5, .32], [L - .5, .32], [L - .2, .38], [L, .58]],
      beltPts: [[0, 1.25], [.3, y1], [L - .3, y1], [L, 1.05]],
      roofPts: [[0, H - .45], [.35, H - .08], [.9, H], [L - 1.0, H], [L - .4, H - .1], [L, H - .55]],
      arches: wx.map(x => ({ x, y: r, R: r + .07 })),
      cls: (q, belt, roof) => { const b = base(q); if (b) return b; const { x, y, lab, yb } = q;
        if ((lab === 'c' || lab === 'l') && y < yb + .1) return 'black';
        if (lab !== 'gs') return lab === 'r' || lab === 'rc' ? 'p' : 'p';
        if (y > t1 + .02 && y < b2 - .02) return 'cream';
        if (y >= t1 - .02 && y <= t1 + .02 || y >= b2 - .02 && y <= b2 + .02) return 'chrome';
        if (y < y1 + .04) return 'p';
        const front = x > L - .7, rear = x < .55;
        if (y < t1) { if (front) return y > 1.12 && y < t1 - .05 ? 'g' : 'p'; if (rear) return 'p'; if (x > L - 1.0 || x < .9) return 'p'; return pil(x) ? 'p' : 'g' }
        if (y > t2) return 'p';
        if (front || rear) return y > b2 + .08 && y < t2 - .05 ? 'g' : 'p';                                  // the wrapped upper windows
        return pil(x) ? 'p' : 'g' } });
    // the stair ribbon: a parallelogram of glass rising from the lower deck at the front door to the upper deck
    const flat = (pts, z, o) => { const sh = new THREE.Shape(); sh.moveTo(-pts[0][0], pts[0][1]); for (const [x, y] of pts.slice(1)) sh.lineTo(-x, y); const g = new THREE.ShapeGeometry(sh); g.rotateY(Math.PI); g.translate(0, 0, z); return K.add(g, o) };
    flat([[L - 2.1, 1.22], [L - 2.95, 1.22], [L - 4.35, 3.6], [L - 3.5, 3.6]], -(W / 2 + .016), { glass: true });
    flat([[L - 2.02, 1.16], [L - 3.03, 1.16], [L - 4.45, 3.66], [L - 3.42, 3.66]], -(W / 2 + .008), { s: 'black', solid: false });
    for (let i = 0; i < 10; i++) { const t = i / 9; K.box(.28, .05, .75, { s: 'dsteel', at: [L - 2.5 - t * 1.5, .55 + t * 1.95, -.68], solid: false }) }   // the steps inside
    // the upper deck floor and seats on both decks
    K.box(L - 1.2, .06, W - .2, { s: 'interior', at: [L / 2, b2 - .12, 0], solid: false });
    rows(K, .9, L - 1.5, .78, .82, 'shirt3', (x, z) => (z < 0 && Math.abs(x - L * .45) < .7) || x > L - 4.6 && z < 0);
    rows(K, .9, L - .9, .78, b2 + .1, 'shirt3', (x, z) => x > L - 4.7 && x < L - 3.2 && z < 0);
    door(K, L - 1.48, .34, 1.04, 2.28, W, { tilt: .006 }); door(K, L * .45, .34, 1.08, 2.1, W, { tilt: .006 });
    K.box(.5, .32, W - .5, { s: 'dash', at: [L - .6, 1.05, 0], solid: false });
    
    skinBVH(K);
    sides(K, L / 2 - .4, (t1 + b2) / 2, L / 2 - 1.6, (b2 - t1) / 2 - .06, { panel: 'livOld', nu: 40, nv: 3 });
    decal(K, { frame: F.front(L + .3, (t1 + b2) / 2, 0, .72, .15), panel: 'dest', nu: 14, nv: 3, pe: 10, off: .012 });
    decal(K, { frame: F.rear(-.3, (t1 + b2) / 2, 0, .45, .12), panel: 'dest', nu: 10, nv: 3, pe: 10, off: .012 });
    for (const s of [1, -1]) { decal(K, { frame: F.front(L + .3, .7, s * (W / 2 - .42), .2, .1), panel: 'headC', nu: 8, nv: 4, pe: 4 });
      decal(K, { frame: F.front(L + .3, .86, s * (W / 2 - .45), .22, .015), s: 'headI', nu: 8, nv: 1, pe: 20, off: .008 });
      decal(K, { frame: F.wrap(-1, s, .7, W / 2 - .7, 1.05, .32, .55, 1.15), s: 'tailI', nu: 6, nv: 6, pe: 8, off: .007 });
      K.tube([L - .4, 2.05, s * (W / 2 - .02)], [L + .02, 2.1, s * (W / 2 + .22)], .022, { s: 'chrome' }); K.box(.06, .28, .15, { s: 'chrome', at: [L + .04, 1.98, s * (W / 2 + .26)] }, .03);
      K.box(.012, .24, .12, { s: 'mirror', at: [L + .005, 1.98, s * (W / 2 + .26)] }) }
    // chrome bumper that follows the round nose
    const bmp = new THREE.TorusGeometry(1.0, .05, 6, 24, Math.PI * .7); bmp.rotateX(Math.PI / 2); bmp.rotateY(-Math.PI * .35); bmp.scale(.42, 1, (W / 2 + .02) / 1.0); bmp.translate(L - .45, .44, 0); K.add(bmp, { s: 'chrome' });
    decal(K, { frame: F.front(L + .3, .58, 0, .32, .05), panel: 'grilleT', nu: 10, nv: 3, pe: 6 });
    decal(K, { frame: F.front(L + .3, .3, 0, .2, .042), panel: 'plate0', nu: 6, nv: 2, pe: 12, off: .014 });
    decal(K, { frame: F.rear(-.3, .55, 0, .2, .042), panel: 'plate0', nu: 6, nv: 2, pe: 12, off: .014 });
    wheels(K, wx, r, tw, wz, 'steel');
    return { wx, wz, r, rb: r, W, col: [.55, .12, .14] } },

  // Campus Glide: an 8.4 m driverless shuttle for Tech Park and the gardens. A pebble: the same at both ends, round in plan and in
  // section, glass from the knee to the roof, wheels pushed to the corners under spats, a glowing band round each end that shows
  // which way it is going, wide sliding doors in the middle, and a sensor crown with a lidar at each end.
  'bus-glide': K => { const L = 8.4, W = 2.3, H = 3.0, r = .42, tw = .26, wx = [1.2, L - 1.2];
    const { belt, roof, wz } = body(K, { L, W, r, tw, endF: 1.35, endR: 1.35, pe: 2.15, tumble: .16, crown: .1, rc: .5, sr: .02,
      botPts: [[0, .7], [.3, .36], [.9, .28], [L - .9, .28], [L - .3, .36], [L, .7]],
      beltPts: [[0, .98], [.5, .86], [1.4, .8], [L - 1.4, .8], [L - .5, .86], [L, .98]],
      roofPts: [[0, H - .5], [.35, H - .14], [1.2, H], [L - 1.2, H], [L - .35, H - .14], [L, H - .5]],
      arches: wx.map(x => ({ x, y: .12, R: .66 })), floor: .36,
      cls: (q, belt, roof) => { const b = base(q); if (b) return b; const { x, y, lab, yb } = q;
        if ((lab === 'c' || lab === 'l') && y < .5) return 'p';
        if (lab === 'l' || lab === 's' || lab === 'c') return 'white';
        if (lab === 'gs') { const yl = belt(x), top = roof(x) - (x < 1.2 || x > L - 1.2 ? .26 : .42);
          if (y < yl + .06) return 'p';
          if (y > top) return y > top + .05 ? 'white' : 'black';
          return 'g' }
        return 'white' } });
    door(K, L / 2, .32, 1.95, 2.22, W, { lit: 'blueL', dz: .01, tilt: .075 });
    for (const s of [1, -1]) { K.box(L - 3.0, .1, .46, { s: 'seatb', at: [L / 2, .82, s * .78], solid: false }); K.box(L - 3.0, .5, .08, { s: 'seatb', at: [L / 2, 1.1, s * .98], solid: false }) }
    K.box(.08, 2.0, .08, { s: 'chrome', at: [L / 2 - 1.4, 1.4, 0], solid: false }); K.box(.08, 2.0, .08, { s: 'chrome', at: [L / 2 + 1.4, 1.4, 0], solid: false });
    // sensor crown: a slim aerofoil along the roof with a lidar dome at each end
    const cr = new THREE.Shape(); cr.moveTo(-.3, 0); cr.lineTo(.3, 0); cr.quadraticCurveTo(.32, .12, 0, .14); cr.quadraticCurveTo(-.32, .12, -.3, 0);
    const crg = new THREE.ExtrudeGeometry(cr, { depth: L - 3.0, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 3, curveSegments: 6 }); crg.rotateY(Math.PI / 2); crg.translate(1.5, H - .02, 0); K.add(crg, { s: 'gloss' });
    for (const e of [1, -1]) { const x = L / 2 + e * (L / 2 - 1.35); K.cyl(.16, .18, .16, 16, { s: 'gloss', at: [x, H + .2, 0] }); K.cyl(.13, .13, .1, 16, { s: 'black', at: [x, H + .33, 0] }); K.box(.05, .04, .26, { s: 'blueL', at: [x, H + .4, 0] }) }
    for (const e of [1, -1]) K.box(.04, .2, .9, { panel: 'dest', at: [L / 2 + e * (L / 2 - .78), H - .3, 0], rot: [0, e > 0 ? 0 : Math.PI, e * -.5] });
    skinBVH(K);
    sides(K, L / 2, .56, L / 2 - 1.9, .12, { panel: 'livGlide', nu: 32, nv: 4 });
    // a glowing band round each end: white at the front, red at the back (it swaps when the shuttle reverses in service)
    for (const s of [1, -1]) { decal(K, { frame: F.wrap(1, s, L - 1.35, 0, .62, .03, -.05, 1.45), s: 'headI', nu: 22, nv: 1, pe: 20, off: .008 });
      decal(K, { frame: F.wrap(-1, s, 1.35, 0, .62, .03, -.05, 1.45), s: 'tailI', nu: 22, nv: 1, pe: 20, off: .008 });
      decal(K, { frame: F.side(L / 2, 2.5, s, L / 2 - 1.8, .012), s: 'blueL', nu: 24, nv: 1, pe: 20, off: .008 }) }
    decal(K, { frame: F.front(L + .3, .44, 0, .2, .042), panel: 'plate2', nu: 6, nv: 2, pe: 12, off: .014 });
    decal(K, { frame: F.rear(-.3, .44, 0, .2, .042), panel: 'plate2', nu: 6, nv: 2, pe: 12, off: .014 });
    wheels(K, wx, r, tw, wz, 'aero');
    return { wx, wz, r, rb: r, W, col: [.2, .55, .55] } },
};
