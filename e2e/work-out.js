/** Presses "Work it out" in a section until no step is left that has it. */
export async function workOut(page, section) {
  const button = page.locator(`#${section}`).getByRole('button', { name: 'Work it out' });
  await button.waitFor();
  while (await button.count()) await button.click();
}

/** Goes through all steps of making keys once the curve is picked. */
export async function makeKeys(page, d) {
  const keys = page.locator('#keys');
  await workOut(page, 'keys');
  if (d) await page.getByLabel('d =').fill(String(d));
  else await keys.getByRole('button', { name: 'Suggest one' }).click();
  await keys.getByRole('button', { name: 'Check it' }).click();
  await workOut(page, 'keys');
}
