import { test, type Page } from '@playwright/test';

// A temporary visual check: prints screenshots into the job log so they can be looked at
// without downloading artifacts. Runs only from the look workflow.
test.skip(!process.env.LOOK, 'only for the look workflow');

async function shot(page: Page, name: string) {
  const s = (await page.screenshot({ type: 'jpeg', quality: 60 })).toString('base64');
  console.log(`@@IMG ${name} ${s.length}`);
  for (let i = 0; i < s.length; i += 6000) console.log('@@B ' + s.slice(i, i + 6000));
  console.log('@@END ' + name);
}

type Gm = {
  G: Record<string, unknown> & { job: null | { x: number; z: number; stage: number; t: string; dw?: number } };
  jobStart: (k: string) => string | null;
  jobStop: () => void;
  dbg: { v47: { curBody: () => string } };
};
type W = { __stacks?: { game: () => Gm } };

test('look at taxi and bus work', async ({ page }) => {
  test.setTimeout(900_000);
  page.on('pageerror', e => console.log('@@ERR ' + e.message));
  page.on(
    'console',
    m => (m.type() === 'error' || m.type() === 'warning') && console.log('@@CON ' + m.text().slice(0, 300))
  );
  await page.goto('/');
  await page.locator('#boot').waitFor({ state: 'detached', timeout: 180_000 });
  await page.waitForTimeout(3000);
  await page
    .getByRole('button', { name: /^(Play|New game)$/ })
    .first()
    .click();
  for (const next of ['Next: your vehicle', 'Next: your home']) await page.getByRole('button', { name: next }).click();
  await page.getByRole('button', { name: 'Start the game' }).click();
  await page.waitForTimeout(4000);
  const tx = await page.evaluate(() => (window as unknown as W).__stacks!.game().jobStart('taxi'));
  console.log('@@STAT taxi ' + tx);
  await page.waitForTimeout(6000);
  await shot(page, 'taxi-start');
  const go = () =>
    page.evaluate(() => {
      const g = (window as unknown as W).__stacks!.game();
      const J = g.G.job!;
      Object.assign(g.G, { x: J.x, z: J.z, vf: 0, vx: 0, vz: 0 });
      return J.stage + ' ' + J.t;
    });
  console.log('@@STAT pickup ' + (await go()));
  await page.waitForTimeout(8000);
  console.log('@@STAT after ' + (await page.evaluate(() => (window as unknown as W).__stacks!.game().G.job?.t)));
  await shot(page, 'taxi-fare');
  const bs = await page.evaluate(() => {
    const g = (window as unknown as W).__stacks!.game();
    g.jobStop();
    return g.jobStart('bus');
  });
  console.log('@@STAT bus ' + bs);
  console.log('@@STAT goto ' + (await go()));
  await page.waitForTimeout(10000);
  console.log(
    '@@STAT body ' + (await page.evaluate(() => (window as unknown as W).__stacks!.game().dbg.v47.curBody()))
  );
  await page.waitForTimeout(60000);
  await shot(page, 'bus-1');
  await page.evaluate(() => {
    const g = (window as unknown as W).__stacks!.game() as unknown as {
      stats: Record<string, unknown>;
      dbg: { v17: { CAMX: { oy: number } } };
    };
    g.stats.cauto = 0;
    g.dbg.v17.CAMX.oy = 1.3;
  });
  await page.waitForTimeout(30000);
  await shot(page, 'bus-side');
  await page.evaluate(() => {
    const g = (window as unknown as W).__stacks!.game() as unknown as { dbg: { v17: { CAMX: { oy: number } } } };
    g.dbg.v17.CAMX.oy = 2.6;
  });
  await page.waitForTimeout(30000);
  await shot(page, 'bus-front');
  await page.evaluate(() => (window as unknown as W).__stacks!.game().jobStop());
  await page.waitForTimeout(4000);
  await shot(page, 'after');
});
