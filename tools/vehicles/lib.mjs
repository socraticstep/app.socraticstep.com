// Core of the Stacks City vehicle generator (v23). Every vehicle is built here from measurements: lofted bodies with real
// glass, cut lines, lamps and wheels. Nothing is copied from any model set. The loft idea (cross-sections swept along the
// length, raised over the wheels) follows the approach of three.js's own CarGenerator (MIT); the code is our own.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh/src/index.js';
import fs from 'node:fs';
THREE.Mesh.prototype.raycast = acceleratedRaycast;
export { THREE, RoundedBoxGeometry };
export const AT = JSON.parse(fs.readFileSync((process.env.OUT || 'out') + '/atlas.json', 'utf8'));
const TW = AT.size, PS = AT.psize;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const swUV = n => { const r = AT.sw[n]; if (!r) throw new Error('no swatch ' + n); return [(r[0] + r[2]) / 2 / TW, (r[1] + r[3]) / 2 / TW] };
const pnR = n => { const r = AT.panel[n]; if (!r) throw new Error('no panel ' + n); return r };
export const pnUV = (n, u, v) => { const r = pnR(n); return [(r[0] + .5 + u * (r[2] - r[0] - 1)) / TW, (r[1] + .5 + v * (r[3] - r[1] - 1)) / TW] };
const RAMPV = 16 / PS;

// monotone cubic through points (no overshoot)
export function mono(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i] } }
  const f = x => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1] };
  f.x0 = xs[0]; f.x1 = xs[n - 1]; return f;
}
const bez = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

// ---------- part buckets ----------
// a: atlas (trim, interior, lamps, wheels in traffic copy), p: paint (shade ramp + instance colour), g: glass
function prep(g) { g = g.index ? g.toNonIndexed() : g.clone(); if (!g.attributes.normal) g.computeVertexNormals(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g }
export class Veh {
  constructor(name) { this.name = name; this.A = []; this.P = []; this.G = []; this.W = []; this.WH = {}; this.solid = []; this.skin = []; this.meta = {} }
  // o: {s: swatch} | {panel, uvf: (u,v)=>[u,v] default existing uv} | {paint:true, sh, hood} | {glass:true} | {wheel:true}
  add(g, o = {}) {
    g = prep(g); const n = g.attributes.position.count, U = g.attributes.uv;
    if (o.at || o.rot || o.sc) { if (o.sc) g.scale(...o.sc); if (o.rot) { if (o.rot[0]) g.rotateX(o.rot[0]); if (o.rot[1]) g.rotateY(o.rot[1]); if (o.rot[2]) g.rotateZ(o.rot[2]) } if (o.at) g.translate(...o.at) }
    if (o.paint) { const sh = new Float32Array(n).fill(o.sh ?? 1), fx = new Float32Array(n).fill(o.hood ? 1 : 0);
      for (let i = 0; i < n; i++) { if (o.hood) { const r = AT.hood; U.setXY(i, (r[0] + U.getX(i) * (r[2] - r[0])) / PS, (r[1] + U.getY(i) * (r[3] - r[1])) / PS) } else U.setXY(i, 1, RAMPV) }
      g.setAttribute('sh', new THREE.BufferAttribute(sh, 1)); g.setAttribute('fx', new THREE.BufferAttribute(fx, 1)); this.P.push(g) }
    else if (o.glass) { const [u, v] = swUV('white'); for (let i = 0; i < n; i++) U.setXY(i, u, v); this.G.push(g) }
    else { if (o.panel) { for (let i = 0; i < n; i++) { const [u, v] = pnUV(o.panel, U.getX(i), 1 - U.getY(i)); U.setXY(i, u, v) } }
      else { const [u, v] = swUV(o.s || 'black'); for (let i = 0; i < n; i++) U.setXY(i, u, v) }
      (o.wheel ? this.W : this.A).push(g) }
    if (o.solid !== false && !o.glass && !o.decal) this.solid.push(g);
    return g }
  box(w, h, d, o, r = 0) { return this.add(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)) : new THREE.BoxGeometry(w, h, d), o) }
  cyl(r1, r2, h, seg, o) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), o) }
  sph(r, o, ws = 12, hs = 8) { return this.add(new THREE.SphereGeometry(r, ws, hs), o) }
  tube(a, b, r, o, seg = 6, r2 = r) { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...A.clone().add(B).multiplyScalar(.5).toArray()); return this.add(g, o) }
  cap(a, b, r, o, seg = 8) { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), g = new THREE.CapsuleGeometry(r, Math.max(.001, L), 4, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...A.clone().add(B).multiplyScalar(.5).toArray()); return this.add(g, o) }
}

// ---------- the body loft ----------
// S: { x0, x1, W, endF, endR, pe, taperF, taperR, bot, belt, roof(optional, greenhouse only), tumble, crown, sr, shDrop,
//      arches:[{x,y,R}], zIn, cls(q)->{b:'p'|'g'|'a', s}, lines:[{x,y0,y1,zmin}], xs:[extra stations], liner:{x0,x1,s}, ds }
const RT = { b: 3, w: 2, c: 2, l: 4, s: 2, gs: 5, rc: 2, r: 4 };
export function hwOf(S) { const L = S.x1 - S.x0, pe = S.pe || 2.3;
  return x => { let f = 1; const tf = (x - (S.x1 - S.endF)) / S.endF, tr = ((S.x0 + S.endR) - x) / S.endR;
    if (tf > 0) f = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, tf), pe)), 1 / pe); if (tr > 0) f = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, tr), pe)), 1 / pe);
    const tp = 1 - (S.taperF || 0) * Math.max(0, (x - S.x0) / L - .5) * 2 - (S.taperR || 0) * Math.max(0, .5 - (x - S.x0) / L) * 2;
    return S.W / 2 * f * tp } }
export function ringAt(S, x) {
  const hw = Math.max(0, S.hw(x)), yb = S.bot(x), yl = S.belt(x);
  const yr0 = S.roof && x >= S.roof.x0 && x <= S.roof.x1 ? S.roof(x) : yl, yr = Math.max(yl, yr0), g = yr - yl;
  let ya = yb; for (const a of S.arches || []) { const dx = x - a.x; if (Math.abs(dx) < a.R) ya = Math.max(ya, a.y + Math.sqrt(a.R * a.R - dx * dx)) }
  ya = Math.min(ya, yl - .12);
  const k = Math.min(1, hw / .3), tuck = .025 * k, rb = Math.min(.06, (yl - ya) * .22) * k, sr = (S.sr ?? .06) * k, shDrop = Math.min(S.shDrop ?? .07, (yl - ya - rb) * .35);
  const zc = Math.max(0, hw - tuck), zIn = Math.max(0, Math.min(S.zIn ?? 9, zc - rb - .01)), ysh = yl - shDrop;
  const gk = Math.min(1, g / .3), hwR = Math.max(0, hw - sr - (S.tumble ?? .15) * gk), rc = Math.min(S.rc ?? .09, g * .4, hwR * .4);
  const P = [], add = (z, y, s) => P.push([Math.max(0, z), y, s]);
  add(0, yb, 'b'); add(zIn * .5, yb, 'b'); add(zIn, yb, 'b');
  add(zIn, ya, 'w'); add(Math.max(zIn, zc - rb), ya, 'w');
  for (const t of [.5, 1]) { const q = bez([zc - rb, ya], [zc, ya], [zc, ya + rb], t); add(q[0], q[1], 'c') }
  for (const t of [.25, .5, .75, 1]) add(zc + (hw - zc) * Math.pow(Math.sin(t * Math.PI / 2), .7), ya + rb + (ysh - ya - rb) * t, 'l');
  for (const t of [.5, 1]) { const q = bez([hw, ysh], [hw, yl], [hw - sr, yl], t); add(q[0], q[1], 's') }
  for (const t of [.07, .35, .65, .93, 1]) add(hw - sr + (hwR - (hw - sr)) * t, yl + (yr - rc - yl) * t, 'gs');
  for (const t of [.5, 1]) { const q = bez([hwR, yr - rc], [hwR, yr], [hwR - rc, yr], t); add(q[0], q[1], 'rc') }
  const cr = (S.crown ?? .03) * Math.min(1, hwR / (S.W / 2));
  for (const t of [.3, .6, .85, 1]) { const z = (hwR - rc) * (1 - t); add(z, yr + cr * (1 - (z / Math.max(1e-6, hwR - rc)) ** 2), 'r') }
  return { P, g, hw, yb, yl, yr, ya };
}
function stations(S) {
  const xs = new Set(), ds = S.ds || .12, push = x => { if (x >= S.x0 - 1e-9 && x <= S.x1 + 1e-9) xs.add(Math.round(x * 2000) / 2000) };
  for (let x = S.x0; x <= S.x1; x += ds) push(x); push(S.x1);
  for (let i = 0; i <= 7; i++) { const t = 1 - Math.cos(i / 7 * Math.PI / 2); push(S.x1 - S.endF * t * 1.05); push(S.x0 + S.endR * t * 1.05) }
  for (const a of S.arches || []) for (let i = -4; i <= 4; i++) push(a.x + a.R * Math.sin(i / 4 * Math.PI / 2));
  for (const f of [S.belt, S.bot, S.roof]) if (f && f.pts) for (const p of f.pts) push(p[0]);
  for (const l of S.lines || []) { push(l.x); push(l.x - .006); push(l.x + .006) }
  for (const x of S.xs || []) push(x);
  const keep = new Set(); for (const l of S.lines || []) for (const d of [-.006, 0, .006]) keep.add(Math.round((l.x + d) * 2000) / 2000);
  const a = [...xs].sort((p, q) => p - q), o = [a[0]]; for (const x of a) if (x - o[o.length - 1] > (keep.has(x) || keep.has(o[o.length - 1]) ? .004 : .03)) o.push(x);
  if (o[o.length - 1] < S.x1) o.push(S.x1); return o;
}
export function loft(K, S, { liner = true } = {}) {
  S.hw = S.hw || hwOf(S);
  const X = stations(S), R = X.map(x => ringAt(S, x)), nr = R[0].P.length;
  // positions for the right half (z>=0); the left is the mirror
  const pos = R.map((r, i) => r.P.map(p => V(X[i], p[1], p[0])));
  // grid normals by area-weighted faces
  const nrm = pos.map(r => r.map(() => V(0, 0, 0)));
  const fn = (a, b, c) => b.clone().sub(a).cross(c.clone().sub(a));
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < nr - 1; j++) {
    const a = pos[i][j], b = pos[i + 1][j], c = pos[i + 1][j + 1], d = pos[i][j + 1], n1 = fn(a, b, c), n2 = fn(a, c, d);
    for (const [p, q, n] of [[i, j, n1], [i, j + 1, n1], [i + 1, j + 1, n1], [i, j, n2], [i + 1, j + 1, n2], [i + 1, j, n2]]) nrm[p][q].add(n) }
  for (const r of nrm) for (const n of r) { if (n.lengthSq() < 1e-14) n.set(0, 1, 0); n.normalize() }
  for (let i = 0; i < X.length; i++) for (let j = 0; j < nr; j++) if (pos[i][j].z < 1e-4) { nrm[i][j].z = 0; if (nrm[i][j].lengthSq() < 1e-6) nrm[i][j].set(i === 0 ? -1 : 1, 0, 0); nrm[i][j].normalize() }
  // shut lines
  const shOf = (p) => { let s = 1; for (const l of S.lines || []) if (Math.abs(p.x - l.x) < 2.5e-4 && p.y >= l.y0 && p.y <= l.y1 && Math.abs(p.z) >= (l.zmin || 0) && Math.abs(p.z) <= (l.zmax ?? 9)) s = Math.min(s, l.k || .28); return s };
  const B = { p: [], g: [], a: {} }, inner = [];
  const emit = (bk, s, verts) => { let L = bk === 'p' ? B.p : bk === 'g' ? B.g : (B.a[s] = B.a[s] || []); L.push(verts) };
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < nr - 1; j++) {
    const lab = R[i].P[j + 1][2], q = pos[i][j].clone().add(pos[i + 1][j + 1]).multiplyScalar(.5);
    const qx = (X[i] + X[i + 1]) / 2, info = { x: qx, y: q.y, z: q.z, lab, j, g: (R[i].g + R[i + 1].g) / 2, yl: (R[i].yl + R[i + 1].yl) / 2, yb: (R[i].yb + R[i + 1].yb) / 2, hw: (R[i].hw + R[i + 1].hw) / 2 };
    let c = S.cls(info); if (typeof c === 'string') c = c === 'p' ? { b: 'p' } : c === 'g' ? { b: 'g' } : { b: 'a', s: c };
    for (const side of [1, -1]) {
      const vv = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ p: V(pos[a][b].x, pos[a][b].y, pos[a][b].z * side), n: V(nrm[a][b].x, nrm[a][b].y, nrm[a][b].z * side) }));
      // right side winding: (a, b, c) and (a, c, d) face outward; the mirror flips
      const tris = side > 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 2, 1], [0, 3, 2]];
      emit(c.b, c.s, { vv, tris });
      if (liner && S.liner && qx >= S.liner.x0 && qx <= S.liner.x1 && c.b !== 'g' && !c.noLiner && lab !== 'b' && lab !== 'w' && lab !== 'c') inner.push({ i, j, side }) }
  }
  const build = list => { if (!list.length) return null; const P = [], N = [], SH = [];
    for (const { vv, tris } of list) for (const t of tris) for (const k of t) { P.push(vv[k].p.x, vv[k].p.y, vv[k].p.z); N.push(vv[k].n.x, vv[k].n.y, vv[k].n.z); SH.push(shOf(vv[k].p)) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.userData.sh = SH; return g };
  const out = [];
  const gp = build(B.p); if (gp) { const sh = gp.userData.sh; const g = K.add(gp, { paint: true }); g.attributes.sh.array.set(sh); out.push(g); K.skin.push(g) }
  const gg = build(B.g); if (gg) { K.add(gg, { glass: true }); K.skin.push(gg) }
  for (const s in B.a) { const g = K.add(build(B.a[s]), { s }); K.skin.push(g) }
  // cabin liner: the same surface pulled 3 cm in, facing inward, wherever it is not glass, plus the two end walls
  if (liner && S.liner) {
    const d = S.liner.d || .035, ip = pos.map((r, i) => r.map((p, j) => p.clone().addScaledVector(nrm[i][j], -d)));
    const P = [], NN = []; for (const { i, j, side } of inner) { const ids = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = ids.map(([a, b]) => V(ip[a][b].x, ip[a][b].y, ip[a][b].z * side)), n = ids.map(([a, b]) => V(-nrm[a][b].x, -nrm[a][b].y, -nrm[a][b].z * side));
      const tris = side > 0 ? [[0, 2, 1], [0, 3, 2]] : [[0, 1, 2], [0, 2, 3]]; for (const t of tris) for (const k of t) { P.push(v[k].x, v[k].y, v[k].z); NN.push(n[k].x, n[k].y, n[k].z) } }
    for (const [xe, dir] of [[S.liner.x0, 1], [S.liner.x1, -1]]) { const r = ringAt(S, xe), pts = r.P.map(p => [p[0], p[1]]), half = pts.map(([z, y]) => [Math.max(0, z - d), y]);
      const full = [...half.map(([z, y]) => [z, y]), ...half.slice().reverse().map(([z, y]) => [-z, y])]; let cz = 0, cy = 0; for (const [z, y] of full) { cz += z; cy += y } cz /= full.length; cy /= full.length;
      for (let k = 0; k < full.length; k++) { const a = full[k], b = full[(k + 1) % full.length]; const tri = dir > 0 ? [[cz, cy], b, a] : [[cz, cy], a, b];
        for (const [z, y] of tri) { P.push(xe, y, z); NN.push(dir, 0, 0) } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); K.add(g, { s: S.liner.s || 'interior', solid: false });
  }
  return { X, R, pos };
}

// ---------- decals: a patch of the body surface found by casting rays ----------
let _bvhSkin = null, _bvhMesh = null;
export function skinBVH(K) { const gs = K.skin.map(g => { const c = g.clone(); for (const k of Object.keys(c.attributes)) if (k !== 'position') c.deleteAttribute(k); return c }); const m = mergeGeometries(gs);
  m.boundsTree = new MeshBVH(m); _bvhMesh = new THREE.Mesh(m, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); return _bvhMesh }
const _rc = new THREE.Raycaster(); _rc.firstHitOnly = true;
export function hitSkin(o, d) { _rc.set(o, d.clone().normalize()); _rc.far = 20; const h = _rc.intersectObject(_bvhMesh, false)[0]; return h || null }
// frame(u,v) -> {o, d}; u,v in [-1,1] after clipping to a rounded shape (pe: exponent, 2 = ellipse, large = rectangle)
export function decal(K, { frame, nu = 14, nv = 6, pe = 4, off = .006, panel, s, mirrorU = false, flipV = false, emit = true }) {
  const P = [], N = [], UV = [], ok = [];
  for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { let u = a / nu * 2 - 1, v = b / nv * 2 - 1; const m = Math.pow(Math.pow(Math.abs(u), pe) + Math.pow(Math.abs(v), pe), 1 / pe); if (m > 1) { u /= m; v /= m }
    const { o, d } = frame(u, v), h = hitSkin(o, d); if (!h) { ok.push(0); P.push(0, 0, 0); N.push(0, 1, 0); UV.push(0, 0); continue }
    const n = h.face.normal.clone(); if (n.dot(d) > 0) n.negate(); const p = h.point.clone().addScaledVector(n, off); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); ok.push(1);
    let uu = (u + 1) / 2, vv = (1 - v) / 2; if (mirrorU) uu = 1 - uu; if (flipV) vv = 1 - vv;
    if (panel) { const [x, y] = pnUV(panel, uu, vv); UV.push(x, y) } else { const [x, y] = swUV(s); UV.push(x, y) } }
  const I = []; const id = (a, b) => b * (nu + 1) + a;
  for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const q = [id(a, b), id(a + 1, b), id(a + 1, b + 1), id(a, b + 1)]; if (q.some(k => !ok[k])) continue;
    // orient so that faces point along the stored normal
    const A = V(P[q[0] * 3], P[q[0] * 3 + 1], P[q[0] * 3 + 2]), Bv = V(P[q[1] * 3], P[q[1] * 3 + 1], P[q[1] * 3 + 2]), C = V(P[q[3] * 3], P[q[3] * 3 + 1], P[q[3] * 3 + 2]);
    const fnv = Bv.clone().sub(A).cross(C.clone().sub(A)), nn = V(N[q[0] * 3], N[q[0] * 3 + 1], N[q[0] * 3 + 2]);
    if (fnv.dot(nn) >= 0) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  const ng = g.toNonIndexed(); // keep uv as computed
  if (emit) { ng.userData.decal = 1; K.A.push(ng) } return ng;
}
// common frames
export const F = {
  front: (x, y, z, hu, hv) => (u, v) => ({ o: V(x + 3, y + v * hv, z - u * hu), d: V(-1, 0, 0) }),
  rear: (x, y, z, hu, hv) => (u, v) => ({ o: V(x - 3, y + v * hv, z + u * hu), d: V(1, 0, 0) }),
  side: (x, y, side, hu, hv, slope = 0) => (u, v) => ({ o: V(x + side * u * hu, y + v * hv + u * slope, side * 3), d: V(0, 0, -side) }),
  top: (x, y, z, hu, hv) => (u, v) => ({ o: V(x - v * hv, y + 3, z + u * hu), d: V(0, -1, 0) }),
  // wraps around a vertical axis at (ax, az): t0..t1 angles (0 = facing +x end, pi/2 = facing the side) for front (end=1) or rear (end=-1)
  wrap: (end, side, ax, az, y, hv, t0, t1, slope = 0, taper = 0) => (u, v) => { const t = t0 + (u + 1) / 2 * (t1 - t0), c = Math.cos(t), s = Math.sin(t), hvv = hv * (1 - taper * (u + 1) / 2);
    return { o: V(ax + end * c * 3, y + v * hvv + slope * u, side * (az + s * 3)), d: V(-end * c, 0, -side * s) } },
};

// ---------- wheels: tyre with tread, rim with spokes, brake disc and caliper; axle along z, outer face toward +z ----------
function revolve(prof, seg, o) { // prof: [[rho, a], ...]; returns geometry around z with uv u=angle, v=profile index
  const P = [], UV = [], I = [], np = prof.length;
  for (let s = 0; s <= seg; s++) { const f = s / seg * Math.PI * 2, c = Math.cos(f), sn = Math.sin(f); for (let k = 0; k < np; k++) { P.push(prof[k][0] * c, prof[k][0] * sn, prof[k][1]); UV.push(s / seg, k / (np - 1)) } }
  for (let s = 0; s < seg; s++) for (let k = 0; k < np - 1; k++) { const a = s * np + k, b = (s + 1) * np + k; I.push(a, b, b + 1, a, b + 1, a + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g }
function mirrorZ(g) { g = g.index ? g.toNonIndexed() : g.clone(); g.scale(1, 1, -1); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
  for (let i = 0; i < P.count; i += 3) for (const A of [P, N, U].filter(Boolean)) { const it = A.itemSize, t = A.array.slice(i * it, i * it + it); A.array.copyWithin(i * it, (i + 2) * it, (i + 3) * it); A.array.set(t, (i + 2) * it) } return g }
export function wheelParts({ r, tw, rim = .68, style = 'alloy5', seg = 14, caliper = 'caliper' }) {
  const out = [], push = (g, o) => out.push([g, o]), rr = r * rim, h = tw / 2;
  // tyre: shoulders and sidewalls in rubber, the crown in tread
  const side = [[rr, -h + .012], [rr + .015, -h + .002], [rr + (r - rr) * .55, -h], [r - .03, -h + .008], [r - .008, -h + .03]];
  const sideO = side.map(([p, a]) => [p, -a]).reverse();
  push(revolve(side, seg), { s: 'rubber' }); push(revolve(sideO, seg), { s: 'rubber' });
  const rep = 3, per = Math.ceil(seg / rep); // tread: one strip per repeat so the pattern can repeat around
  for (let k = 0; k < rep; k++) { const f0 = k / rep * Math.PI * 2, f1 = (k + 1) / rep * Math.PI * 2, P = [], UV = [], I = [], prof = [[r - .008, -h + .03], [r, -h + .045], [r, 0], [r, h - .045], [r - .008, h - .03]];
    for (let s = 0; s <= per; s++) { const f = f0 + (f1 - f0) * s / per; for (let q = 0; q < prof.length; q++) { P.push(prof[q][0] * Math.cos(f), prof[q][0] * Math.sin(f), prof[q][1]); UV.push(s / per, q / (prof.length - 1)) } }
    for (let s = 0; s < per; s++) for (let q = 0; q < prof.length - 1; q++) { const a = s * prof.length + q, b = a + prof.length; I.push(a, b, b + 1, a, b + 1, a + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); push(g, { panel: 'tread' }) }
  if (style === 'spoke') { // bicycle style: thin rim, alpha spokes
    const d = new THREE.CircleGeometry(rr, seg); push(d.clone().translate(0, 0, .004), { panel: 'spokes' }); push(mirrorZ(d.clone().translate(0, 0, .004)), { panel: 'spokes' });
    push(revolve([[rr, -h * .7], [rr - .012, -h * .5], [rr - .012, h * .5], [rr, h * .7]], seg), { s: 'alu' }); return out }
  // rim lip and barrel
  push(revolve([[rr + .004, h - .012], [rr - .01, h - .004], [rr - .022, h - .02], [rr - .024, -h + .02], [rr - .01, -h + .006], [rr + .004, -h + .012]], seg), { s: style === 'steel' ? 'steel' : 'alu' });
  const back = new THREE.CircleGeometry(rr - .02, 16); back.translate(0, 0, -h + .03); push(back, { s: 'alud' });
  // brake disc and caliper (seen through the spokes)
  if (style !== 'steel') { const dsk = new THREE.CircleGeometry(rr * .8, 18); dsk.translate(0, 0, h * .05); push(dsk, { panel: 'disc', disc: 1 });
    const cg = new RoundedBoxGeometry(.07, rr * .5, .05, 1, .015); cg.translate(-rr * .62, rr * .25, h * .18); cg.rotateZ(-.5); push(cg, { s: caliper }) }
  const fz = h - .016;
  if (style === 'steel') { // pressed steel wheel: dish, ring of holes, hub and nuts
    push(revolve([[rr - .022, fz - .01], [rr * .78, fz - .03], [rr * .45, fz - .02], [rr * .3, fz + .002], [rr * .18, fz + .01], [0, fz + .02]], seg), { s: 'steel' });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, g = new THREE.CircleGeometry(rr * .09, 8); g.translate(Math.cos(a) * rr * .6, Math.sin(a) * rr * .6, fz - .022); push(g, { s: 'black' }) }
    const hub = new THREE.CylinderGeometry(rr * .16, rr * .18, .05, 12); hub.rotateX(Math.PI / 2); hub.translate(0, 0, fz + .03); push(hub, { s: 'chrome' }); return out }
  const nsp = style === 'multi' ? 10 : style === 'aero' ? 5 : 5, wHub = style === 'multi' ? .018 : .035, wRim = style === 'multi' ? .012 : style === 'aero' ? .07 : .026;
  for (let k = 0; k < nsp; k++) { const a = k / nsp * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), px = -s, py = c, r0 = rr * .2, r1 = rr - .02;
    // a spoke: top face and two side walls, dished toward the hub
    const pts = [[r0, -wHub], [r1, -wRim], [r1, wRim], [r0, wHub]].map(([rho, w]) => [c * rho + px * w * (rho / r1 * .4 + .6), s * rho + py * w * (rho / r1 * .4 + .6), rho]);
    const zf = rho => fz - .02 * (1 - (rho - r0) / (r1 - r0)) + .012, P = [], I = [];
    for (const [x, y, rho] of pts) P.push(x, y, zf(rho)); for (const [x, y, rho] of pts) P.push(x, y, zf(rho) - .03);
    I.push(0, 1, 2, 0, 2, 3, 4, 1, 0, 4, 5, 1, 3, 2, 6, 3, 6, 7);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); push(g, { s: style === 'aero' ? 'gloss' : 'alu' }) }
  if (style === 'aero') { const g = revolve([[rr - .02, fz - .01], [rr * .7, fz + .004], [rr * .35, fz + .012], [0, fz + .016]], seg); push(g, { s: 'alu', aeroFace: 1 }) }
  const hub = revolve([[rr * .22, fz - .01], [rr * .2, fz + .008], [rr * .12, fz + .016], [0, fz + .018]], 12); push(hub, { s: 'alud' });
  return out;
}
// add a wheel to the vehicle: bucket W for traffic, also returns geometry list for the player's car
export function addWheel(K, x, y, z, spec) { for (const [g0, o] of wheelParts(spec)) { let g = g0; if (z < 0) g = mirrorZ(g); g = g.clone(); g.translate(x, y, z); K.add(g, { ...o, wheel: true }) } }
export function heroWheel(spec, sideNeg) { const k = .35 / spec.r, gs = []; for (const [g0, o] of wheelParts({ ...spec, r: .35, tw: spec.tw * k })) { let g = sideNeg ? mirrorZ(g0) : g0.clone(); const K = new Veh('t'); K.add(g, o); gs.push(K.A[0]) } return mergeGeometries(gs.map(g => { g = g.index ? g.toNonIndexed() : g; return g })) }

// ---------- people for bikes ----------
export function rider(K, { hip, knee, foot, sh, hand, head, shirt = 'jacket', legs = 'trouser', skin = 'skin1', helm = 'helmb', z0 = .13, back = null }) {
  for (const z of [-z0, z0]) { const H = [hip[0], hip[1], z * .8], Kn = [knee[0], knee[1], z * 1.25], Ft = [foot[0], foot[1], z * 1.35];
    K.cap(H, Kn, .075, { s: legs }); K.cap(Kn, Ft, .058, { s: legs }); K.box(.24, .08, .1, { s: 'black', at: [Ft[0] + .05, Ft[1] - .02, Ft[2]] }, .03) }
  K.cap([hip[0], hip[1] + .05, 0], [sh[0], sh[1], 0], .15, { s: shirt });
  for (const z of [-1, 1]) { const S = [sh[0], sh[1] - .02, z * .19], Hd = [hand[0], hand[1], z * (hand[2] ?? .3)], E = [(S[0] + Hd[0]) / 2 - .02, (S[1] + Hd[1]) / 2 - .08, z * .25];
    K.cap(S, E, .05, { s: shirt }); K.cap(E, Hd, .042, { s: shirt }); K.sph(.045, { s: skin, at: Hd }, 8, 6) }
  K.cap([sh[0], sh[1], 0], [head[0] - .02, head[1] - .14, 0], .055, { s: skin });
  K.sph(.115, { s: skin, at: [head[0], head[1], 0] }, 12, 9);
  if (helm) { K.add(new THREE.SphereGeometry(.142, 14, 10, 0, Math.PI * 2, 0, Math.PI * .62), { s: helm, at: [head[0] - .01, head[1] + .015, 0], rot: [0, 0, .35] });
    K.add(new THREE.SphereGeometry(.146, 12, 6, -Math.PI * .32, Math.PI * .64, Math.PI * .38, Math.PI * .26), { s: 'visor', at: [head[0] - .01, head[1] + .015, 0], rot: [0, -Math.PI / 2, 0] }) }
  else K.add(new THREE.SphereGeometry(.12, 12, 8, 0, Math.PI * 2, 0, Math.PI * .5), { s: 'hair', at: [head[0] - .015, head[1] + .02, 0] });
  if (back) K.box(...back.size, { s: back.s, at: back.at }, .03);
}

// ---------- finishing: ambient occlusion into the paint, centre the vehicle, pack ----------
export function finish(K, extra) {
  // recentre on x
  const all = [...K.A, ...K.P, ...K.G, ...K.W]; const bb = new THREE.Box3(); for (const g of all) { g.computeBoundingBox(); bb.union(g.boundingBox) }
  const cx = (bb.min.x + bb.max.x) / 2; for (const g of all) g.translate(-cx, 0, 0); for (const g of K.solid) if (!all.includes(g)) g.translate(-cx, 0, 0);
  // AO: rays against the whole vehicle and the ground
  const occ = mergeGeometries([...K.solid, ...K.W].map(g => { const c = (g.index ? g.toNonIndexed() : g).clone(); for (const k of Object.keys(c.attributes)) if (k !== 'position') c.deleteAttribute(k); return c }).concat([(() => { const p = new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2); const c = p.toNonIndexed(); c.deleteAttribute('normal'); c.deleteAttribute('uv'); return c })()]));
  occ.boundsTree = new MeshBVH(occ); const om = new THREE.Mesh(occ, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(); rc.firstHitOnly = true;
  const DIRS = []; for (let i = 0; i < 18; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 18); DIRS.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - r * r)]) }
  const t1 = V(), t2 = V(), d = V(), o = V();
  for (const g of K.P) { const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, SH = g.attributes.sh, FX = g.attributes.fx, cache = new Map();
    for (let i = 0; i < P.count; i++) { if (FX.getX(i)) continue; const key = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)},${N.getX(i).toFixed(2)},${N.getY(i).toFixed(2)},${N.getZ(i).toFixed(2)}`; let ao = cache.get(key);
      if (ao == null) { const n = V(N.getX(i), N.getY(i), N.getZ(i)).normalize(); t1.set(Math.abs(n.x) < .9 ? 1 : 0, Math.abs(n.x) < .9 ? 0 : 1, 0).cross(n).normalize(); t2.copy(n).cross(t1);
        let hit = 0; o.set(P.getX(i), P.getY(i), P.getZ(i)).addScaledVector(n, .006);
        for (const [a, b, c] of DIRS) { d.set(0, 0, 0).addScaledVector(t1, a).addScaledVector(t2, b).addScaledVector(n, c).normalize(); rc.set(o, d); rc.far = .7; const h = rc.intersectObject(om, false)[0]; if (h) hit += 1 - h.distance / .7 * .5 }
        ao = 1 - Math.min(1, hit / DIRS.length * 1.15); cache.set(key, ao) }
      U.setX(i, Math.max(.16, Math.min(1, (.3 + .7 * ao) * SH.getX(i)))) } }
  const md = { L: +(bb.max.x - bb.min.x).toFixed(3), W: +(bb.max.z - bb.min.z).toFixed(3), H: +bb.max.y.toFixed(3), x0: +(bb.min.x - cx).toFixed(3), x1: +(bb.max.x - cx).toFixed(3), ...extra };
  if (md.wx) md.wx = md.wx.map(x => +(x - cx).toFixed(3));
  return md;
}
const merge = gs => { gs = gs.filter(Boolean).map(g => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) c.setAttribute(k, g.attributes[k]); return c }); if (!gs.length) return null; return mergeVertices(mergeGeometries(gs), 1e-5) };
export function geos(K) { return { a: merge(K.A), w: merge(K.W), p: merge(K.P), g: merge(K.G) } }
export { mergeGeometries, mergeVertices, merge };
