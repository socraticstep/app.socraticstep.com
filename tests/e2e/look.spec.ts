import { test, type Page } from '@playwright/test';

// A temporary visual check: prints screenshots into the job log. Runs only from the look workflow.
test.skip(!process.env.LOOK, 'only for the look workflow');

async function shot(page: Page, name: string) {
  const s = (await page.screenshot({ type: 'jpeg', quality: 60 })).toString('base64');
  console.log(`@@IMG ${name} ${s.length}`);
  for (let i = 0; i < s.length; i += 6000) console.log('@@B ' + s.slice(i, i + 6000));
  console.log('@@END ' + name);
}
type G = {
  setClock: (h: number) => void;
  travel: (x: number, z: number) => void;
  map: { places: [string, number, number][] };
  watch: (i: unknown) => number;
  cam: () => string;
  walk: () => unknown;
};
type W = { __stacks?: { game: () => G } };

test('look at people and the player by day', async ({ page }) => {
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
  await page.waitForTimeout(4000);
  await page.evaluate(() => (window as unknown as W).__stacks?.game().setClock(12));
  await page.waitForTimeout(4000);
  await shot(page, 'start-noon');
  const r = await page.evaluate(() => String((window as unknown as W).__stacks?.game().walk()));
  console.log('@@STAT walk ' + r);
  await page.waitForTimeout(6000);
  await shot(page, 'onfoot-still');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(2500);
  await shot(page, 'onfoot-walking');
  await page.keyboard.up('KeyW');
  await page.keyboard.down('KeyR');
  await page.keyboard.up('KeyR');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(2000);
  await shot(page, 'onfoot-running');
  await page.keyboard.up('KeyW');
  for (let k = 0; k < 2; k++) {
    const v = await page.evaluate(() => (window as unknown as W).__stacks?.game().cam() ?? '');
    await page.waitForTimeout(2000);
    await shot(page, `view${k}-${v}`);
  }
  for (let k = 0; k < 6; k++) {
    const i = await page.evaluate(() => (window as unknown as W).__stacks?.game().watch('next') ?? -2);
    await page.waitForTimeout(3000);
    await shot(page, `watch${k}-${i}`);
  }
});
