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

test('look at the people in the streets', async ({ page }) => {
  test.setTimeout(420_000);
  page.on('pageerror', e => console.log('@@ERR ' + e.message));
  page.on(
    'console',
    m => (m.type() === 'error' || m.type() === 'warning') && console.log('@@CON ' + m.text().slice(0, 300))
  );
  await page.goto('/');
  await page.locator('#boot').waitFor({ state: 'detached', timeout: 180_000 });
  await page.waitForTimeout(5000);
  await shot(page, 'home');
  await page
    .getByRole('button', { name: /^(Play|New game)$/ })
    .first()
    .click();
  for (const next of ['Next: your vehicle', 'Next: your home']) await page.getByRole('button', { name: next }).click();
  await page.getByRole('button', { name: 'Start the game' }).click();
  await page.waitForTimeout(5000);
  await shot(page, 'start');
  type W = {
    __stacks?: {
      game: () => {
        watch: (i: unknown) => number;
        cam: () => string;
        crowdNear: (r: number) => [number, number, string, number, number, number][];
      };
    };
  };
  const overlaps = async (label: string) => {
    const l = await page.evaluate(() => (window as unknown as W).__stacks?.game().crowdNear(70) ?? []);
    let close = 0;
    let same = 0;
    for (const [i, p] of l.entries())
      for (const q of l.slice(i + 1)) {
        if (p[4] || q[4] || p[5] || q[5]) continue;
        const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (d < 0.5) close++;
        if (d < 0.05) same++;
      }
    console.log(`@@STAT ${label} people=${l.length} under0.5m=${close} same=${same}`);
  };
  await overlaps('start');
  for (let k = 0; k < 5; k++) {
    const i = await page.evaluate(() => (window as unknown as W).__stacks?.game().watch('next') ?? -2);
    await page.waitForTimeout(3500);
    await shot(page, `watch${k}-${i}`);
  }
  await overlaps('after-watch');
  await page.evaluate(() => (window as unknown as W).__stacks?.game().watch(-1));
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(2500);
  await shot(page, 'drive1');
  await page.waitForTimeout(2500);
  await shot(page, 'drive2');
  await page.keyboard.up('KeyW');
  await page.keyboard.down('Space');
  await page.waitForTimeout(2000);
  await page.keyboard.up('Space');
  await overlaps('after-drive');
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(1500);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(4000);
  await page.keyboard.up('KeyW');
  await shot(page, 'walk');
  for (let k = 0; k < 3; k++) {
    const v = await page.evaluate(() => (window as unknown as W).__stacks?.game().cam() ?? '');
    await page.waitForTimeout(2500);
    await shot(page, `cam${k}-${v}`);
  }
});
