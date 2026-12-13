// Films one promo shot (or the probe) from a capture build served on 127.0.0.1:4173.
// Usage: node tools/promo/capture.mjs <job> <outDir>   job = probe | <shotId>:<v|h>
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const here = new URL('.', import.meta.url).pathname;
const cfg = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const [job, outDir = 'promo-out'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const [shotId, aspect = 'v'] = job.split(':');
const probe = shotId === 'probe';
const scale = cfg.scale || 1;
const size = probe
  ? { width: 540, height: 960 }
  : aspect === 'v'
    ? { width: Math.round(1080 * scale), height: Math.round(1920 * scale) }
    : { width: Math.round(1920 * scale), height: Math.round(1080 * scale) };
const FPS = 30;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync']
});
const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1 });
// No statistics, error reports or sign-in traffic from filming.
await ctx.route(/supabase\.co|_vercel\/(insights|speed-insights)|vitals\.vercel/, r => r.abort());
await ctx.addInitScript({ path: join(here, 'clock.js') });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(String(e.message)));
page.on('console', m => m.type() === 'error' && errs.push(m.text()));

await page.goto('http://127.0.0.1:4173/');
await page.locator('#boot').waitFor({ state: 'detached', timeout: 240_000 });
log('city built');
// Software graphics can take seconds per frame while the full city draws behind the menus,
// so Playwright's "stable" check may never pass: press the buttons through the page instead.
const press = async name => {
  const b = page.getByRole('button', { name }).first();
  await b.waitFor({ state: 'attached', timeout: 180_000 });
  await b.evaluate(el => el.click());
  log('pressed', String(name));
  await page.waitForTimeout(800);
};
await press(/^(Play|New game)$/);
for (const next of ['Next: your vehicle', 'Next: your home', 'Start the game']) await press(next);
await page.locator('#ttl').waitFor({ state: 'hidden', timeout: 180_000 });
await page.waitForTimeout(1500);
await page.evaluate(() => window.__vt.go());
log('playing, virtual time on');

// Page-side helpers: finding places and running the shot's camera.
await page.evaluate(() => {
  const g = window.__stacks.game();
  const E = (window.__E = { g });
  E.place = n => {
    const p = g.map.places.find(q => String(q[0]).toLowerCase().includes(String(n).toLowerCase()));
    return p ? { x: p[1], z: p[2], n: p[0] } : null;
  };
  E.pt = a => {
    if (Array.isArray(a)) return { x: a[0], y: a[1] ?? 0, z: a[2] ?? 0 };
    if (a === 'hero' || a == null) return { x: g.G.x, y: g.G.y || 0, z: g.G.z, h: g.G.h };
    if (typeof a === 'string' && a.startsWith('place:')) {
      const p = E.place(a.slice(6));
      return { x: p.x, y: 0, z: p.z };
    }
    if (typeof a === 'string' && a.startsWith('expr:')) return new Function('g', 'E', 'return (' + a.slice(5) + ')')(g, E);
    return { x: 0, y: 0, z: 0 };
  };
  E.ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  E.setup = s => {
    const out = {};
    if (s.res != null && g.stats) g.stats.res = s.res;
    if (s.traffic != null) g.setTraffic(s.traffic);
    if (s.travel != null) {
      const p = Array.isArray(s.travel) ? { x: s.travel[0], z: s.travel[1] } : E.place(s.travel);
      out.place = p;
      if (p) g.travel(p.x + (s.dx || 0), p.z + (s.dz || 0));
    }
    if (s.heading != null) {
      g.G.h = s.heading;
      g.G.cy = s.heading;
    }
    if (s.clock != null) g.setClock(s.clock);
    if (s.clockSpeed != null) g.setSpeed(s.clockSpeed);
    else g.setSpeed(0);
    if (s.weather) g.setWeather(s.weather);
    if (s.camMode != null) g.G.cm = s.camMode;
    if (s.walk) g.walk();
    if (s.run) new Function('g', 'E', s.run)(g, E);
    out.G = { x: g.G.x, z: g.G.z, h: g.G.h };
    return out;
  };
  E.camFor = c => {
    if (!c) return null;
    if (c.type === 'game') {
      // The game's own camera, with only the lens changed (tall frames need a wider one).
      if (!c.fov) return null;
      return cam => {
        if (cam.fov !== c.fov) {
          cam.fov = c.fov;
          cam.updateProjectionMatrix();
        }
      };
    }
    let hs = null;
    return (cam, _t) => {
      const f = window.__cap.f,
        n = window.__cap.n || 1,
        u = c.ease === false ? f / Math.max(1, n - 1) : E.ease(f / Math.max(1, n - 1));
      const T = E.pt(c.at);
      let px, py, pz, lx, ly, lz;
      if (c.type === 'orbit') {
        const a = (c.a0 || 0) + (c.sweep || 0) * u;
        const r = c.r + (c.r1 != null ? (c.r1 - c.r) * u : 0),
          h = c.h + (c.h1 != null ? (c.h1 - c.h) * u : 0);
        px = T.x + Math.cos(a) * r;
        pz = T.z + Math.sin(a) * r;
        py = (T.y || 0) + h;
        lx = T.x;
        ly = (T.y || 0) + (c.lookY || 0);
        lz = T.z;
      } else if (c.type === 'path') {
        const L = (a, b) => a + (b - a) * u;
        px = T.x + L(c.from[0], c.to[0]);
        py = (T.y || 0) + L(c.from[1], c.to[1]);
        pz = T.z + L(c.from[2], c.to[2]);
        const la = c.lookFrom || [0, 0, 0],
          lb = c.lookTo || la;
        lx = T.x + L(la[0], lb[0]);
        ly = (T.y || 0) + L(la[1], lb[1]);
        lz = T.z + L(la[2], lb[2]);
      } else if (c.type === 'follow') {
        // Behind (or beside) a moving object along its heading, with a smoothed heading.
        const h = T.h || 0;
        if (hs == null) hs = h;
        let d = h - hs;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        hs += d * (c.lag ?? 0.12);
        const [back, up, side] = c.off || [10, 4, 0],
          [ahead, lookUp] = c.look || [10, 1];
        // The game's heading: forward is (cos h, -sin h), as for the player and traffic.
        const fx = Math.cos(hs),
          fz = -Math.sin(hs);
        const sw = c.swing ? c.swing * (u - 0.5) : 0;
        const sx = -fz,
          sz = fx;
        px = T.x - fx * back + sx * (side + sw);
        pz = T.z - fz * back + sz * (side + sw);
        py = (T.y || 0) + up;
        lx = T.x + fx * ahead;
        ly = (T.y || 0) + lookUp;
        lz = T.z + fz * ahead;
      }
      cam.position.set(px, py, pz);
      cam.lookAt(lx, ly, lz);
      const fov = c.fov1 != null ? c.fov + (c.fov1 - c.fov) * u : c.fov;
      if (fov && cam.fov !== fov) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
    };
  };
});

const step = (n, capture) =>
  page.evaluate(
    ([n, capture, ms]) => {
      let r = 0;
      for (let i = 0; i < n; i++) r += window.__vt.step(ms);
      if (!capture) return r;
      return document.getElementById('c').toDataURL('image/jpeg', 0.94);
    },
    [n, capture, 1000 / FPS]
  );
const save = (file, data) => writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));

async function shoot(shot, dir, frames, opts = {}) {
  const info = await page.evaluate(s => window.__E.setup(s), shot.setup || {});
  for (const k of shot.keys || []) await page.keyboard.down(k);
  await page.evaluate(c => {
    window.__cap.cam = null;
    window.__cap.f = 0;
    window.__cap.spec = c;
  }, shot.cam || null);
  // Let traffic, people and lights settle before the first kept frame.
  const warm = shot.warm ?? 60;
  for (let i = 0; i < warm; i += 10) await step(Math.min(10, warm - i), false);
  await page.evaluate(n => {
    window.__cap.n = n;
    window.__cap.cam = window.__E.camFor(window.__cap.spec);
  }, frames);
  mkdirSync(dir, { recursive: true });
  const t0 = Date.now();
  const picks = opts.picks;
  for (let f = 0; f < frames; f++) {
    await page.evaluate(f => (window.__cap.f = f), f);
    const keep = !picks || picks.includes(f);
    const data = await step(1, keep);
    if (keep) save(join(dir, `f${String(f).padStart(4, '0')}.jpg`), data);
    if (f % 30 === 0) log(shot.id, 'frame', f, '/', frames);
  }
  for (const k of shot.keys || []) await page.keyboard.up(k);
  const ms = (Date.now() - t0) / frames;
  log(shot.id, 'done', Math.round(ms), 'ms per frame');
  return { ...info, msPerFrame: Math.round(ms) };
}

if (probe) {
  const peek = await page.evaluate(() => {
    const g = window.__stacks.game();
    const flat = o => {
      if (!o || typeof o !== 'object') return o;
      const r = {};
      for (const k of Object.keys(o).slice(0, 60)) {
        const v = o[k];
        r[k] =
          v == null || typeof v !== 'object'
            ? typeof v === 'function'
              ? 'fn'
              : v
            : Array.isArray(v)
              ? `array(${v.length})` + (v.length && typeof v[0] !== 'object' ? ':' + v.slice(0, 6).join(',') : '')
              : v.isVector3 || v.isVector2
                ? [v.x, v.y, v.z]
                : (v.constructor && v.constructor.name) || 'obj';
      }
      return r;
    };
    const d = g.dbg || {};
    return {
      places: g.map.places,
      metro: g.map.metro.map(l => ({ n: l.n, c: l.c, st: l.st, pts: l.p && l.p.length })),
      mapKeys: Object.keys(g.map),
      G: flat(g.G),
      camx: flat(g.camx),
      cams: flat(g.life && g.life.CAMS),
      npc0: flat(d.NPC && d.NPC[0]),
      npcBus: flat(d.NPC && d.NPC.find(n => n.bus)),
      npcN: d.NPC && d.NPC.length,
      busN: d.NPC && d.NPC.filter(n => n.bus).length,
      mtr: flat(d.v26 && d.v26.MTR && d.v26.MTR[0]),
      mtrN: d.v26 && d.v26.MTR && d.v26.MTR.length,
      mnet0: flat(d.v26 && d.v26.MNET && d.v26.MNET[0]),
      busl0: flat(d.v25 && d.v25.BUSL && d.v25.BUSL[0]),
      plane: flat(d.v19 && d.v19.PLN),
      ships: flat(d.v19 && d.v19.SHIPS),
      fly: flat(d.v19 && d.v19.FLY),
      txs0: flat(d.v19 && d.v19.TXS && d.v19.TXS[0]),
      txsK: d.v19 && d.v19.TXS && d.v19.TXS.map(t => t.k),
      sites: d.SITES && d.SITES.map(s => s.n),
      bounds: g.map.bounds,
      stats: flat(g.stats)
    };
  });
  writeFileSync(join(outDir, 'probe.json'), JSON.stringify(peek, null, 1));
  const out = [];
  for (const s of cfg.probe) {
    try {
      const r = await shoot(s, join(outDir, 'stills', s.id), s.frames || 2, { picks: s.picks || [0, (s.frames || 2) - 1] });
      out.push({ id: s.id, ...r });
    } catch (e) {
      out.push({ id: s.id, error: String(e) });
      log(s.id, 'failed', e);
    }
  }
  writeFileSync(join(outDir, 'probe-shots.json'), JSON.stringify({ out, errs: errs.slice(0, 40) }, null, 1));
} else {
  const shot = cfg.shots.find(s => s.id === shotId);
  if (!shot) throw new Error('no shot ' + shotId);
  const s2 = { ...shot, ...(shot[aspect] || {}) };
  if (shot[aspect] && shot[aspect].cam) s2.cam = { ...shot.cam, ...shot[aspect].cam };
  const frames = Math.round((s2.seconds || 3) * FPS);
  const dir = join(outDir, 'frames');
  const r = await shoot(s2, dir, frames);
  const name = `${shotId}-${aspect}`;
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(dir, 'f%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-pix_fmt', 'yuv420p', join(outDir, name + '.mp4')
  ]);
  writeFileSync(join(outDir, name + '.json'), JSON.stringify({ ...r, errs: errs.slice(0, 20) }, null, 1));
  // Keep a few stills to check framing without opening the clip.
  for (const f of [0, Math.floor(frames / 2), frames - 1])
    execFileSync('cp', [join(dir, `f${String(f).padStart(4, '0')}.jpg`), join(outDir, `${name}-f${f}.jpg`)]);
}
await browser.close();
log('finished', job);
