import { expect, test } from '@playwright/test';

test('a digit is hidden behind the shared point, step by step', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Your private number d').fill('2'); // Q = 2G
  await expect(page.locator('#encrypt-work')).toBeHidden();
  await page.getByRole('group', { name: 'Digit to encrypt' }).getByText('8').click();
  await page.getByLabel('A secret number k').fill('2'); // R = 2G and S = 4G = (3, 1)
  await expect(page.locator('#encrypt-steps')).toContainText('S = 2Q = (3, 1)');
  await expect(page.locator('#encrypt-steps')).toContainText('c = 8 + 3 = 11 → 1');
  await expect(page.locator('#encrypted')).toHaveText('1');
  await expect(page.locator('#encrypted-point')).toHaveText('R = (6, 3)');
});
