// Release check: the game's asset files are present, and after `npm run build` the built pages
// point at hashed bundles that exist. Usage: node scripts/check.mjs [--dist]
import { access, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PUB = join(ROOT, 'public');
const need = [
  'people/LICENSE.txt',
  'manifest.webmanifest',
  'admin-map.json',
  'licenses/three.txt',
  'licenses/supabase-js.txt'
];
for (let i = 0; i < 10; i++) need.push(`people/p${i}.glb`, `people/p${i}.webp`, `people/face/p${i}.webp`);
for (let i = 0; i < 16; i++) need.push(`people/q${i}.glb`, `people/q${i}.webp`, `people/face/q${i}.webp`);
need.push(
  'vehicles/fleet.bin',
  'vehicles/atlas.png',
  'vehicles/paint.png',
  'vehicles/orm.png',
  'vehicles/lights.png',
  'vehicles/LICENSE.txt'
);
need.push('town/veg.bin', 'town/leaves.webp', 'town/LICENSE.txt');
for (const b of ['o', 'w', 'p']) need.push(`town/bark_${b}.jpg`, `town/bark_${b}_n.jpg`);

let failed = 0;
const fail = msg => {
  console.error(msg);
  failed++;
};
for (const f of need) {
  try {
    await access(join(PUB, f));
  } catch {
    fail(`Missing: public/${f}`);
  }
}
for (const f of ['index.html', 'admin.html', 'src/game/main.ts', 'src/admin/main.ts', 'src/cloud/cloud.js']) {
  try {
    await access(join(ROOT, f));
  } catch {
    fail(`Missing: ${f}`);
  }
}

// Vercel runs api/*.ts as Node ES modules, which need the .js extension on relative imports.
for (const f of (await readdir(join(ROOT, 'api'))).filter(f => f.endsWith('.ts'))) {
  const src = await readFile(join(ROOT, 'api', f), 'utf8');
  for (const m of src.matchAll(/from '(\.\.?\/[^']+)'/g)) {
    if (!m[1].endsWith('.js')) fail(`api/${f} imports ${m[1]} without .js, which fails on Vercel`);
  }
}
if (process.argv.includes('--dist')) {
  const dist = join(ROOT, 'dist');
  for (const page of ['index.html', 'admin.html']) {
    const html = await readFile(join(dist, page), 'utf8').catch(() => '');
    if (!html) {
      fail(`Missing: dist/${page} (run npm run build first)`);
      continue;
    }
    const refs = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+)"/g)].map(m => m[1]);
    if (!refs.some(r => r.endsWith('.js'))) fail(`dist/${page} loads no bundle`);
    for (const r of refs) {
      try {
        await access(join(dist, r));
      } catch {
        fail(`dist/${page} points at a missing file: ${r}`);
      }
    }
  }
  const assets = await readdir(join(dist, 'assets')).catch(() => []);
  if (assets.some(a => a.endsWith('.map'))) fail('dist has source maps; production builds ship without them');
  const big = [];
  for (const a of assets.filter(a => a.endsWith('.js'))) {
    const { size } = await import('node:fs').then(fs => fs.statSync(join(dist, 'assets', a)));
    if (size > 1_000_000) big.push(`${a} (${Math.round(size / 1024)} KB)`);
  }
  if (big.length) fail(`Bundles over 1 MB: ${big.join(', ')}`);
}

if (failed) {
  console.error(`${failed} problem(s) found`);
  process.exit(1);
}
console.log(
  `All ${need.length} asset files present${process.argv.includes('--dist') ? ' and the built pages are complete' : ''}.`
);
