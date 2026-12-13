// Checks that the game's files are all present and that its main script parses.
// Usage: node scripts/check.mjs
import { readFile, access, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const need = ['index.html', 'people/LICENSE.txt'];
for (let i = 0; i < 10; i++) need.push(`people/p${i}.js`, `people/p${i}.webp`, `people/face/p${i}.webp`);
for (let i = 0; i < 16; i++) need.push(`people/q${i}.glb`, `people/q${i}.webp`, `people/face/q${i}.webp`);
need.push('people/anim_m.js', 'people/anim_f.js');
need.push('vehicles/fleet.bin', 'vehicles/atlas.png', 'vehicles/paint.png', 'vehicles/orm.png', 'vehicles/lights.png', 'vehicles/LICENSE.txt');
need.push('cloud.js', 'admin.html', 'vendor/supabase.js', 'vendor/supabase/LICENSE');
need.push('town/veg.bin', 'town/leaves.webp', 'town/LICENSE.txt');
for (const b of ['o', 'w', 'p']) need.push(`town/bark_${b}.jpg`, `town/bark_${b}_n.jpg`);
let failed = 0;
for (const f of need) {
  try { await access(join(ROOT, f)); } catch { console.error(`Missing: ${f}`); failed++; }
}
for (const page of ['index.html', 'admin.html']) {
  const html = await readFile(join(ROOT, page), 'utf8');
  const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  if (!m) { console.error(`No module script found in ${page}`); failed++; continue; }
  const dir = await mkdtemp(join(tmpdir(), 'stacks-check-'));
  const file = join(dir, 'main.mjs');
  await writeFile(file, m[1]);
  try { execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' }); }
  catch { console.error(`The main script in ${page} does not parse`); failed++; }
  await rm(dir, { recursive: true, force: true });
}
if (failed) { console.error(`${failed} problem(s) found`); process.exit(1); }
console.log(`All ${need.length} files present and the page scripts parse.`);
