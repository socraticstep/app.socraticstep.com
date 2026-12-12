// The fleet: which body each model key gets. Keys match the game's model names. All measurements in metres.
import { THREE, decal, F } from './lib.mjs';
import { carBody, carDetails } from './cars.mjs';
import { HEAVY } from './heavy.mjs';
const car = (o, d = {}, hero) => K => { const S = carBody(K, o); const e = carDetails(K, S, { ...o, ...d }); if (d.after) d.after(K, S, e, K.meta); return { ...e, hero: hero || { r: e.r, tw: o.tw ?? .225, style: d.wheel || 'alloy5', caliper: d.caliper }, col: d.col || [.12, .25, .55] } };
const side = (K, x, y, hu, hv, panel, o = {}) => { for (const s of [1, -1]) decal(K, { frame: F.side(x, y, s, hu, hv), panel, nu: o.nu ?? 24, nv: o.nv ?? 3, pe: o.pe ?? 10, off: o.off ?? .008, ...o }) };
const SEDAN = {};
export const BUILD = {
  sedan: car(SEDAN, { col: [.12, .25, .55] }),
  taxi: car(SEDAN, { col: [.85, .62, .1], wheel: 'steel', after(K, S, e, m) {
    K.box(.5, .15, .24, { panel: 'taxiSign', at: [(m.xC + m.xB) / 2, m.roofH + .1, 0] }); K.box(.4, .03, .16, { s: 'black', at: [(m.xC + m.xB) / 2, m.roofH + .02, 0] });
    side(K, 2.4, .62, 1.3, .045, 'livTaxi', { nu: 30, nv: 1 }) } }),
  police: car(SEDAN, { col: [.92, .92, .9], wheel: 'steel', after(K, S, e, m) {
    side(K, 2.35, .72, 1.55, .17, 'livPolice', { nu: 30, nv: 5 });
    K.box(.06, .26, 1.0, { s: 'black', at: [m.L + .08, .42, 0] }); for (const z of [-.42, .42]) K.box(.25, .05, .05, { s: 'black', at: [m.L - .03, .42, z] }) } }),
  'sedan-sports': car({ L: 4.55, W: 1.88, wb: 2.7, xr: .92, r: .36, tw: .245, clear: .14, roofH: 1.3, beltR: .95, cowl: .9, hood: .82, nose: .47, deck: .93, tail: .58,
    xD: .95, xC: 1.7, xB: 2.72, xA: 3.42, doors: 2, bp: [], endF: .4, tumble: .22 }, { col: [.72, .12, .08], wheel: 'multi', exhaust: true, seatR: 1.6, seatF: 2.4, grille: 'grilleS', grilleW: .34 }),
  'hatchback-sports': car({ L: 4.1, W: 1.8, wb: 2.62, xr: .78, r: .34, clear: .16, roofH: 1.45, beltR: .98, cowl: .95, hood: .89, nose: .54, deck: .98, tail: .62,
    xD: .2, xC: .58, xB: 2.42, xA: 3.05, hatch: true, bp: [1.95], rdx: 1.0, endR: .2,
    beltPts: [[0, .66], [.03, .86], [.1, .95], [.2, .98], [1.2, .97], [3.05, .95], [3.45, .89], [3.7, .8], [3.96, .73], [4.06, .66], [4.1, .54]] }, { col: [.9, .9, .88], wheel: 'multi', tailY: .92, plateR: .6, exhaust: true }),
  suv: car({ L: 4.72, W: 1.9, wb: 2.82, xr: .92, r: .37, tw: .24, clear: .26, roofH: 1.72, beltR: 1.12, cowl: 1.1, hood: 1.04, nose: .72, deck: 1.1, tail: .78,
    xD: .26, xC: .52, xB: 3.05, xA: 3.78, hatch: true, bp: [2.35], rdx: 1.35, clad: .17, tumble: .16, endR: .22,
    beltPts: [[0, .8], [.03, 1.0], [.12, 1.08], [.26, 1.12], [1.4, 1.12], [3.78, 1.1], [4.15, 1.04], [4.45, .97], [4.64, .9], [4.72, .72]] }, { col: [.2, .22, .24], tailY: 1.05, plateR: .78, grilleW: .45, grilleH: .09 }),
  'suv-luxury': car({ L: 4.95, W: 1.96, wb: 2.98, xr: .98, r: .39, tw: .25, clear: .24, roofH: 1.74, beltR: 1.12, cowl: 1.1, hood: 1.06, nose: .76, tail: .78,
    xD: .28, xC: .55, xB: 3.2, xA: 3.98, hatch: true, bp: [2.48], rdx: 1.42, clad: .1, tumble: .16, endR: .22, roofS: 'black',
    beltPts: [[0, .8], [.03, 1.0], [.12, 1.08], [.28, 1.12], [1.5, 1.12], [3.98, 1.1], [4.35, 1.06], [4.7, 1.0], [4.88, .93], [4.95, .74]] }, { col: [.05, .06, .07], wheel: 'multi', tailY: 1.04, plateR: .78, grille: 'grilleS', grilleW: .5, grilleH: .14, grilleY: .9, headP: 'headB', tailP: 'tailB' }),
  'race-future': car({ L: 4.45, W: 1.98, wb: 2.65, xr: .86, r: .36, tw: .27, clear: .1, roofH: 1.12, beltR: .86, cowl: .8, hood: .7, nose: .36, deck: .9, tail: .62,
    xD: .95, xC: 1.6, xB: 2.3, xA: 3.08, doors: 2, bp: [], endF: .55, pe: 2.2, tumble: .26, crown: .05,
    beltPts: [[0, .6], [.05, .8], [.2, .88], [.95, .86], [2.1, .84], [3.08, .8], [3.6, .7], [4.1, .55], [4.38, .44], [4.45, .34]] },
    { col: [.85, .1, .06], wheel: 'aero', caliper: 'caliperg', headP: 'headC', tailP: 'tailC', seatR: null, seatF: 2.0, fin: false, grille: false, headY: .58, tailY: .78, plateF: .3, plateR: .48,
      after(K, S, e, m) { K.box(.32, .03, 1.7, { s: 'black', at: [.15, 1.06, 0] }); for (const z of [-.7, .7]) K.box(.22, .2, .03, { s: 'black', at: [.2, .96, z] });
        side(K, 1.55, .48, .35, .1, 'vents', { nu: 6, nv: 3 }) } }),
  'city-ev': car({ L: 3.62, W: 1.76, wb: 2.46, xr: .6, r: .32, tw: .2, clear: .16, roofH: 1.58, beltR: 1.0, cowl: 1.0, hood: .93, nose: .62, tail: .66,
    xD: .14, xC: .38, xB: 2.3, xA: 2.92, hatch: true, bp: [1.75], rdx: .85, endF: .3, endR: .18, tumble: .14,
    beltPts: [[0, .7], [.03, .9], [.14, 1.0], [1.2, 1.0], [2.92, 1.0], [3.2, .95], [3.45, .88], [3.58, .78], [3.62, .62]] },
    { col: [.55, .75, .7], wheel: 'aero', grille: false, drl: true, tailY: .92, plateR: .55, headP: 'headD', tailP: 'tailD' }),
  robotaxi: car({ L: 4.0, W: 1.86, wb: 2.9, xr: .55, r: .34, tw: .22, clear: .16, roofH: 1.82, beltR: .96, cowl: .96, hood: .92, nose: .66, tail: .66,
    xD: .1, xC: .32, xB: 3.6, xA: 3.82, hatch: true, bp: [2.05], rdx: .7, endF: .26, endR: .26, tumble: .12, roofS: 'black', crown: .05,
    beltPts: [[0, .7], [.03, .88], [.1, .96], [2, .96], [3.82, .96], [3.92, .9], [3.98, .8], [4.0, .66]] },
    { col: [.93, .94, .95], wheel: 'aero', grille: false, drl: true, tailY: .86, headY: .8, plateR: .55, plateF: .45, headP: 'headD', tailP: 'tailD', seatF: 2.6, seatR: 1.1, fin: false,
      after(K, S, e, m) { K.cyl(.13, .14, .14, 16, { s: 'black', at: [2.0, m.roofH + .1, 0] }); K.cyl(.1, .1, .06, 16, { s: 'gloss', at: [2.0, m.roofH + .2, 0] });
        for (const s of [1, -1]) K.box(.12, .08, .06, { s: 'black', at: [3.55, m.roofH - .05, s * (m.W / 2 - .05)] });
        side(K, 2.0, .55, 1.3, .03, 'blueL', { s: 'blueL', panel: undefined, nu: 20, nv: 1 }) } }),
  truck: car({ L: 5.35, W: 1.96, wb: 3.22, xr: 1.02, r: .38, tw: .25, clear: .27, roofH: 1.86, beltR: 1.12, cowl: 1.12, hood: 1.1, nose: .8, deck: 1.1, tail: .76,
    xD: 2.05, xC: 2.2, xB: 3.38, xA: 3.98, bp: [3.02], rdx: 2.12, clad: .12, tumble: .14, endR: .14, endF: .3,
    beltPts: [[0, .76], [.02, 1.0], [.06, 1.1], [2.05, 1.12], [3.98, 1.12], [4.4, 1.1], [4.95, 1.04], [5.22, .98], [5.35, .8]],
    roofPts: [[2.05, 1.12], [2.08, 1.5], [2.14, 1.76], [2.2, 1.84], [2.8, 1.86], [3.38, 1.85], [3.6, 1.62], [3.8, 1.36], [3.98, 1.12]],
    lines: [{ x: .14, y0: .5, y1: 1.2, zmin: 0 }, { x: 3.92, y0: .4, y1: 1.1, zmin: .8 }, { x: 3.02, y0: .4, y1: 1.12, zmin: .8 }, { x: 2.12, y0: .4, y1: 1.12, zmin: .8 }, { x: 5.0, y0: .9, y1: 1.3, zmin: 0 }] },
    { col: [.55, .1, .1], seatF: 3.1, seatR: 2.42, tailY: .95, plateR: .55, grilleW: .55, grilleH: .14, grilleY: .95, grille: 'grilleT', lightBar: false, handles: [3.25, 2.35],
      after(K, S, e, m) { K.box(1.92, .05, 1.72, { s: 'black', at: [1.07, 1.17, 0] }); for (const z of [-.9, .9]) K.box(1.95, .06, .06, { s: 'black', at: [1.07, 1.17, z] }) } }),
  van: car({ L: 4.95, W: 1.92, wb: 3.0, xr: .95, r: .34, tw: .225, clear: .2, roofH: 1.98, beltR: 1.12, cowl: 1.1, hood: 1.02, nose: .74, tail: .66,
    xD: .2, xC: .42, xB: 3.85, xA: 4.32, hatch: true, bp: [3.28], rdx: 2.3, endR: .16, endF: .32, tumble: .1, crown: .05,
    beltPts: [[0, .7], [.03, .95], [.1, 1.08], [.2, 1.12], [4.32, 1.1], [4.55, 1.02], [4.8, .92], [4.92, .82], [4.95, .66]] }, { col: [.9, .9, .88], tailY: .98, plateR: .6, grilleW: .45, grilleY: .86, seatF: 3.45, seatR: 2.6 }),
  ambulance: car({ L: 6.0, W: 2.1, wb: 3.66, xr: 1.12, r: .36, tw: .24, clear: .22, roofH: 2.6, beltR: 1.2, cowl: 1.18, hood: 1.1, nose: .8, tail: .7,
    xD: .04, xC: .1, xB: 4.95, xA: 5.38, hatch: true, bp: [], doors: 2, endR: .1, endF: .32, tumble: .06, crown: .03, rc: .12, wR: 4.42, sail: 'p',
    beltPts: [[0, .72], [.015, 1.1], [.04, 1.2], [5.38, 1.18], [5.6, 1.1], [5.85, .98], [5.96, .88], [6.0, .74]],
    roofPts: [[.04, 1.2], [.06, 2.2], [.1, 2.58], [2, 2.6], [4.95, 2.6], [5.1, 2.0], [5.25, 1.55], [5.38, 1.18]],
    lines: [{ x: 4.42, y0: .4, y1: 2.0, zmin: .9 }, { x: 5.32, y0: .4, y1: 1.18, zmin: .9 }, { x: 2.6, y0: .4, y1: 2.2, zmin: .9 }, { x: 1.55, y0: .4, y1: 2.2, zmin: .9 }] },
    { col: [.95, .95, .93], wheel: 'steel', seatF: 4.6, seatR: null, tailY: 1.2, plateR: .6, grilleY: .92, grilleW: .5, handles: [4.62, 2.5], lightBar: false,
      after(K, S, e, m) { side(K, 2.6, 1.45, 2.3, .4, 'livAmb', { nu: 36, nv: 6 }) } }),

  ...Object.fromEntries(Object.entries(HEAVY).map(([k, fn]) => [k, K => { const e = fn(K); const col = e.col; delete e.col; return { ...e, col } }])),
};
