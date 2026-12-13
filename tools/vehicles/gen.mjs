// Builds every vehicle and writes public/vehicles/fleet.bin (same layout as before, plus a glass section).
import fs from 'node:fs';
import { THREE, Veh, finish, geos, heroWheel } from './lib.mjs';
import { BUILD } from './fleet.mjs';
const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : null, dump = process.argv.includes('--dump'), out = process.argv.includes('--out');
const OUT = {}, BIN = []; let binLen = 0;
function push(arr) { const pad = (4 - (binLen % 4)) % 4; if (pad) { BIN.push(Buffer.alloc(pad)); binLen += pad } const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); BIN.push(b); const o = binLen; binLen += b.length; return o }
function pack(g) { if (!g) return null; const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count; if (n > 65535) throw new Error('too many verts ' + n);
  const p = new Int16Array(n * 3), q = new Int8Array(n * 4), u = new Uint16Array(n * 2), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) p[i * 3 + c] = Math.round(P.getComponent(i, c) * 2000); v.set(N.getX(i), N.getY(i), N.getZ(i)).normalize();
    q[i * 4] = Math.round(v.x * 127); q[i * 4 + 1] = Math.round(v.y * 127); q[i * 4 + 2] = Math.round(v.z * 127); u[i * 2] = Math.round(Math.min(1, Math.max(0, U.getX(i))) * 65535); u[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, U.getY(i))) * 65535) }
  return { n, m: g.index.count, p: push(p), q: push(q), u: push(u), i: push(new Uint16Array(g.index.array)) } }
const js = g => g && { p: Array.from(g.attributes.position.array, v => +v.toFixed(4)), n: Array.from(g.attributes.normal.array, v => +v.toFixed(3)), u: Array.from(g.attributes.uv.array, v => +v.toFixed(5)), i: Array.from(g.index.array) };
for (const [name, fn] of Object.entries(BUILD)) {
  if (only && !only.includes(name)) continue;
  const K = new Veh(name), ex = fn(K), wheel = ex.hero; delete ex.hero; const col = ex.col; delete ex.col;
  const md = finish(K, ex), G = geos(K);
  const cnt = { a: G.a?.attributes.position.count, w: G.w?.attributes.position.count, p: G.p?.attributes.position.count, g: G.g?.attributes.position.count };
  console.log(name.padEnd(16), 'L', md.L, 'W', md.W, 'H', md.H, 'wx', md.wx, 'r', md.r, 'verts', JSON.stringify(cnt), 'tris', ((G.a?.index.count || 0) + (G.w?.index.count || 0) + (G.p?.index.count || 0) + (G.g?.index.count || 0)) / 3);
  if (dump) fs.writeFileSync(`${process.env.OUT || 'out'}/${name}.json`, JSON.stringify({ L: md.L, H: md.H, col, a: js(G.a), w: js(G.w), p: js(G.p), g: js(G.g) }));
  OUT[name] = { kind: 'car', ...md, a: pack(G.a), w: pack(G.w), p: pack(G.p), g: pack(G.g) };
  if (wheel) { OUT[name].hl = pack(new THREE.BufferGeometry().copy(geosOne(heroWheel(wheel, true)))); OUT[name].hr = pack(geosOne(heroWheel(wheel, false))) }
}
function geosOne(g) { const K = { A: [g], W: [], P: [], G: [] }; return geos(K).a }
if (out) { const hdr = Buffer.from(JSON.stringify({ v: 2, m: OUT })), pad = (4 - (hdr.length + 4) % 4) % 4;
  const buf = Buffer.concat([Buffer.from(Uint32Array.of(hdr.length + pad).buffer), hdr, Buffer.alloc(pad, 32), ...BIN]); fs.writeFileSync((process.env.OUT || 'out') + '/fleet.bin', buf); console.log('fleet.bin', buf.length, 'bytes') }
