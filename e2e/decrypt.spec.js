import { expect, test } from '@playwright/test';
import { makeKeys, workOut } from './work-out.js';

const decrypt = (page) => page.getByRole('button', { name: 'Decrypt', exact: true }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '(mod 97)' }).click();
  await makeKeys(page);
  await page.getByRole('group', { name: 'Digit to encrypt' }).getByText('7').click();
  await page.locator('#encrypt').getByRole('button', { name: 'Suggest one' }).click();
  await page.locator('#encrypt').getByRole('button', { name: 'Check it' }).click();
  await workOut(page, 'encrypt');
});

test('the received message can be taken along and decrypted', async ({ page }) => {
  await page.getByRole('button', { name: 'Take both to the decrypt part' }).click();
  await decrypt(page);
  await expect(page.locator('#decrypted')).toBeHidden();
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toHaveText('7');
  await expect(page.locator('#decrypt-note')).toHaveText('That is the digit you encrypted.');
});

test('mistakes are explained, and a changed digit gives a different answer', async ({ page }) => {
  await page.getByRole('button', { name: 'Use what I received' }).click();
  const hidden = page.getByLabel('Encrypted digit');
  await hidden.fill(String((Number(await hidden.inputValue()) + 1) % 10));
  await decrypt(page);
  await expect(page.locator('#decrypted')).toBeHidden();
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toHaveText('8');
  await expect(page.locator('#decrypt-note')).toContainText('not the message you received');

  await page.getByLabel('x of R').fill('0');
  await page.getByLabel('y of R').fill('0');
  await decrypt(page);
  await expect(page.getByRole('alert')).toContainText('must be one of the points');
  await expect(page.locator('#decrypted')).toBeHidden();
});

test('the encrypted digit must be a single digit', async ({ page }) => {
  await page.getByRole('button', { name: 'Use what I received' }).click();
  for (const wrong of ['10', '-1', '']) {
    await page.getByLabel('Encrypted digit').fill(wrong);
    await decrypt(page);
    await expect(page.getByRole('alert')).toHaveText('The encrypted digit must be from 0 to 9.');
    await expect(page.locator('#decrypt-steps .step')).toHaveCount(0);
  }
});

test('changing the key clears the old result', async ({ page }) => {
  await page.getByRole('button', { name: 'Use what I received' }).click();
  await decrypt(page);
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toBeVisible();
  await page.getByRole('button', { name: '(mod 17)' }).click();
  await expect(page.locator('#decrypted')).toBeHidden();
  await expect(page.getByLabel('x of R')).toHaveValue('');
});
