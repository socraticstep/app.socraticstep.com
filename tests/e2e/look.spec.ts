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

type Rv = {
  rv: null | { clock: number; fin: number; s: number; rate: number; lat: number };
  p: { x: number; z: number };
};
type W = {
  __stacks?: {
    game: () => {
      G: { x: number; z: number; walk: boolean };
      dbg: {
        v46: {
          RACES: { x: number; z: number }[];
          V5: { race: null | { go: boolean; t: number; cp: number; rv: Rv[] } };
          raceStart: (i: number) => string;
        };
      };
    };
  };
};

test('look at a street race with rivals', async ({ page }) => {
  test.setTimeout(420_000);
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
  await page.waitForTimeout(5000);
  for (const i of [0, 1]) {
    const r = await page.evaluate(i => {
      const g = (window as unknown as W).__stacks!.game();
      const R = g.dbg.v46.RACES[i]!;
      g.G.x = R.x;
      g.G.z = R.z;
      return g.dbg.v46.raceStart(i);
    }, i);
    console.log('@@STAT start ' + i + ' ' + r);
    await page.waitForTimeout(1200);
    await shot(page, `grid${i}`);
    await page.evaluate(() => {
      const r = (window as unknown as W).__stacks!.game().dbg.v46.V5.race;
      if (r) {
        r.go = true;
        r.t = 0;
      }
    });
    const log = async (label: string) => {
      const s = await page.evaluate(() => {
        const g = (window as unknown as W).__stacks!.game();
        const r = g.dbg.v46.V5.race;
        const hud = document.getElementById('dobjt')?.textContent ?? '';
        return JSON.stringify({
          on: !!r,
          t: r && Math.round(r.t),
          cp: r && r.cp,
          hud,
          rv: r
            ? r.rv.map(
                n =>
                  n.rv && {
                    c: Math.round(n.rv.clock),
                    s: Math.round(n.rv.s),
                    rate: +n.rv.rate.toFixed(2),
                    lat: +n.rv.lat.toFixed(1),
                    fin: n.rv.fin
                  }
              )
            : null
        });
      });
      console.log('@@STAT ' + label + ' ' + s);
    };
    await log(`go${i}`);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(6000);
    await shot(page, `race${i}a`);
    await log(`a${i}`);
    await page.waitForTimeout(8000);
    await page.keyboard.up('KeyW');
    await shot(page, `race${i}b`);
    await log(`b${i}`);
    await page.waitForTimeout(12000);
    await shot(page, `race${i}c`);
    await log(`c${i}`);
    await page.evaluate(
      () =>
        (window as unknown as W).__stacks!.game().dbg.v46.V5.race &&
        (
          window as unknown as { __stacks: { game: () => { dbg: { v46: { raceStop: (w: string) => void } } } } }
        ).__stacks
          .game()
          .dbg.v46.raceStop('test')
    );
    await page.waitForTimeout(1500);
  }
});
