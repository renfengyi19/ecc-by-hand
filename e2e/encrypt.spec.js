import { expect, test } from '@playwright/test';
import { makeKeys, workOut } from './work-out.js';

test('a digit is hidden behind the shared point, step by step', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '(mod 17)' }).click();
  await makeKeys(page, 2); // Q = 2G
  await page.getByRole('group', { name: 'Digit to encrypt' }).getByText('8').click();
  const steps = page.locator('#encrypt-steps');
  await page.getByLabel('k =').fill('19');
  await page.locator('#encrypt').getByRole('button', { name: 'Check it' }).click();
  await expect(steps).toContainText('k must be a whole number from 2 to 18');
  await page.getByLabel('k =').fill('2'); // R = 2G and S = 4G = (3, 1)
  await page.locator('#encrypt').getByRole('button', { name: 'Check it' }).click();

  // Only the formula is there until the visitor asks for more.
  await expect(steps).toContainText('R = k × G = 2 × (5, 1)');
  await expect(steps).not.toContainText('(6, 3)');
  await expect(page.locator('#encrypted')).toBeHidden();
  await workOut(page, 'encrypt');
  await expect(page.locator('#encrypt-steps')).toContainText('S = 2Q = (3, 1)');
  await expect(page.locator('#encrypt-steps')).toContainText('c = 8 + 3 = 11 → 1');
  await expect(page.locator('#encrypted')).toHaveText('1');
  await expect(page.locator('#encrypted-point')).toHaveText('R = (6, 3)');

  // A different k makes everything below it out of date.
  await page.getByLabel('k =').fill('3');
  await expect(steps.locator('.step')).toHaveCount(1);
  await expect(page.locator('#encrypted')).toBeHidden();
  await expect(page.locator('#decrypt .work')).toBeHidden();
});

test('a random digit, with suggested numbers, comes back after decrypting', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '(mod 43)' }).click();
  await makeKeys(page);
  await page.locator('#random-digit').click();
  const digits = page.getByRole('group', { name: 'Digit to encrypt' });
  const digit = await digits.locator('[aria-pressed="true"]').textContent();
  expect(digit).toMatch(/^[0-9]$/);
  const encrypt = page.locator('#encrypt');
  await encrypt.getByRole('button', { name: 'Suggest one' }).click();
  await encrypt.getByRole('button', { name: 'Check it' }).click();
  await workOut(page, 'encrypt');
  await page.getByRole('button', { name: 'Take both to the decrypt part' }).click();
  await page.getByRole('button', { name: 'Decrypt', exact: true }).click();
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toHaveText(digit);
});
