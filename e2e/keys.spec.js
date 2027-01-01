import { expect, test } from '@playwright/test';
import { makeKeys } from './work-out.js';

const curve = (page, p) => page.getByRole('button', { name: `(mod ${p})` });

test('each step of making keys waits for the visitor', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#key-plot')).toBeHidden();
  await curve(page, 17).click();
  const plot = page.locator('#key-plot');
  await expect(plot).toHaveAttribute('aria-label', /18 points/);
  await expect(plot).not.toHaveAttribute('aria-label', /Q is at/);

  const steps = page.locator('#key-steps');
  const next = steps.getByRole('button', { name: 'Work it out' });
  await expect(steps.locator('.step')).toHaveCount(1);
  await expect(steps).not.toContainText('137');
  await next.click();
  await expect(steps).toContainText('x³ + 2x + 2 = 5³ + 2 × 5 + 2 = 137 → 1');

  // Nothing comes after d until a good one is entered.
  await expect(steps.locator('.step')).toHaveCount(2);
  for (const wrong of ['1', '19', '2.5', '']) {
    await page.getByLabel('d =').fill(wrong);
    await page.getByRole('button', { name: 'Check it' }).click();
    await expect(steps).toContainText('d must be a whole number from 2 to 18.');
  }
  await page.getByLabel('d =').fill('9');
  await page.getByRole('button', { name: 'Check it' }).click();
  await expect(steps).toContainText('Q = d × G = 9 × (5, 1)');
  await expect(steps).not.toContainText('(7, 6)');
  await expect(page.locator('#key-pair')).toBeHidden();
  await next.click();

  await expect(steps).toContainText('9 = 1 + 8, so 9G = G + 8G');
  await steps.getByText('2G = G + G = (6, 3)').click();
  await expect(steps.getByText('(3 × 5² + 2) ÷ (2 × 1) = 77 ÷ 2 → 9 ÷ 2')).toBeVisible();
  await expect(page.locator('#public-key')).toHaveText('Q = (7, 6)');
  await expect(page.locator('#private-key')).toHaveText('d = 9');
  await expect(plot).toHaveAttribute('aria-label', /Q is at \(7, 6\)/);

  // A new d makes the keys out of date.
  await page.getByLabel('d =').fill('10');
  await expect(page.locator('#key-pair')).toBeHidden();
  await expect(plot).not.toHaveAttribute('aria-label', /Q is at/);
  await expect(page.locator('#encrypt .work')).toBeHidden();
});

test('suggested numbers work on every curve', async ({ page }) => {
  await page.goto('/');
  for (const [p, count] of [
    [43, 46],
    [97, 102],
    [17, 18],
  ]) {
    await curve(page, p).click();
    await expect(page.locator('#key-plot .point')).toHaveCount(count);
    await makeKeys(page);
    await expect(page.locator('#public-key')).toHaveText(/^Q = \(\d+, \d+\)$/);
  }
});

test('nothing sticks out on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await curve(page, 97).click();
  await makeKeys(page, 95);
  for (const line of await page.locator('#key-steps summary').all()) await line.click();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBe(320);
});
