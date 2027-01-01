import { expect, test } from '@playwright/test';

test('a private number gives a public point, with the working shown', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Your private number d').fill('9');
  await expect(page.locator('#public-key')).toHaveText('Q = (7, 6)');
  await expect(page.locator('#private-key')).toHaveText('d = 9');
  const steps = page.locator('#key-steps');
  await expect(steps).toContainText('9 = 1 + 8, so 9G = G + 8G');
  await expect(steps).toContainText('2G = G + G = (6, 3)');
  await expect(steps.getByText('(3 × 5² + 2) ÷ (2 × 1) = 77 ÷ 2 → 9 ÷ 2')).toBeVisible();
  await expect(page.locator('#key-plot')).toHaveAttribute(
    'aria-label',
    /18 points.*Q is at \(7, 6\)/,
  );
});

test('every curve and random numbers work', async ({ page }) => {
  await page.goto('/');
  for (const [p, count] of [
    [43, 46],
    [97, 102],
    [17, 18],
  ]) {
    await page.getByRole('button', { name: `(mod ${p})` }).click();
    await expect(page.locator('#key-plot .point')).toHaveCount(count);
    await page.getByRole('button', { name: 'Pick one at random' }).click();
    await expect(page.locator('#public-key')).toHaveText(/^Q = \(\d+, \d+\)$/);
  }
});

test('nothing sticks out on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.getByRole('button', { name: '(mod 97)' }).click();
  await page.getByLabel('Your private number d').fill('95');
  for (const line of await page.locator('#key-steps summary').all()) await line.click();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBe(320);
});

test('a click before the page is ready is not lost', async ({ page }) => {
  await page.route('**/keys.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const button = page.getByRole('button', { name: /at random/ });
  await expect(button).toBeDisabled();
  await button.click(); // waits until it is enabled
  await expect(page.locator('#private-key')).toHaveText(/^d = \d+/);
});
