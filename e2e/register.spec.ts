import { expect, test } from '@playwright/test';

/** Registering picks your section; after that Omnes opens straight to it. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('omnes.intro', '1'));
});
test('a grown-up registers, passes the check, and lands in their section', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Register' }).click();
  await page.getByLabel('Username').fill('mama1');
  await page.getByLabel('Password').fill('secret1');
  await page.getByTestId('register-adults').click();
  const gate = page.getByTestId('register-gate');
  const q = await gate.locator('p').textContent();
  const [a, b] = (q ?? '').match(/(\d+) × (\d+)/)!.slice(1).map(Number);
  await gate.getByRole('button', { name: String(a * b), exact: true }).click();
  await expect(page.getByTestId('register-gate-ok')).toBeVisible();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/kasama\.html\?tab=today&who=adults/);

  // Back on the front door, only their own section is shown.
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible();
  await expect(page.getByTestId('section-adults')).toBeVisible();
  await expect(page.getByTestId('section-kids')).toHaveCount(0);
});

test('tech team sign-up needs the church team code', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Register' }).click();
  await page.getByLabel('Username').fill('techie1');
  await page.getByLabel('Password').fill('secret1');
  await page.getByTestId('register-tech').click();
  await page.getByTestId('register-team-code').fill('nope');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('alert')).toContainText('team code');
  await page.getByTestId('register-team-code').fill('OMNES');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/who=tech/);
});
