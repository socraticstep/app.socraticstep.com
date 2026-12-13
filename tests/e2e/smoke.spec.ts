import { expect, test } from '@playwright/test';

// Errors that come from outside the game (analytics script on a preview host, blocked fonts).
const outside = (t: string) => /_vercel\/(insights|speed-insights)|fonts\.g(oogleapis|static)\.com/.test(t);

test('the game loads, starts and draws', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on(
    'console',
    m => m.type() === 'error' && !outside(m.text() + (m.location().url ?? '')) && errors.push(m.text())
  );

  await page.goto('/');
  await expect(page).toHaveTitle(/Stacks City/);
  // The loader (#boot) leaves once the city is built.
  await expect(page.locator('#boot')).toHaveCount(0, { timeout: 120_000 });
  await expect(page.locator('body')).not.toHaveClass(/nogl/);
  await page.screenshot({ path: info.outputPath('home.png') });

  // Start a new game from the home screen and play for a moment.
  await page
    .getByRole('button', { name: /^(Play|New game)$/ })
    .first()
    .click();
  // New game is three steps: who you are, your vehicle, your home.
  for (const next of ['Next: your vehicle', 'Next: your home']) {
    await page.getByRole('button', { name: next }).click();
  }
  await page.getByRole('button', { name: 'Start the game' }).click();
  await expect(page.locator('#ttl')).toBeHidden();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: info.outputPath('playing.png') });

  expect(errors).toEqual([]);
});

test('the staff portal shows its sign-in', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/admin');
  await expect(page.getByPlaceholder('you@example.com')).toBeVisible({ timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('health reports the build', async ({ request }) => {
  test.skip(!process.env.E2E_URL, 'needs a deployed site; vite preview has no functions');
  const r = await request.get('/api/health');
  expect(r.ok()).toBe(true);
  expect(await r.json()).toMatchObject({ build: expect.stringMatching(/^v\d+/) });
});
