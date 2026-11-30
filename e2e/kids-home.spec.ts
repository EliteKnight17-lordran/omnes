import { test as base, expect } from '@playwright/test';

/** The new front door: guest login, four sections, the grown-up check, and the kids' Bible. */
const test = base;
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test('guest picks Kids, taps the Bible, and reaches the open-book home', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible();
  await page.getByTestId('guest').tap();
  await expect(page.getByTestId('section-kids')).toBeVisible();
  await page.getByTestId('section-kids').tap();
  await page.getByTestId('tap-bible').tap();
  await expect(page.getByTestId('book-spine')).toBeAttached({ timeout: 5000 });
  await expect(page.getByTestId('kid-level')).toContainText('Level 1');
  await expect(page.getByTestId('daily-verse')).not.toBeEmpty();
});

test('grown-up sections ask a grown-up question first', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('guest').tap();
  await page.getByTestId('section-adults').tap();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Grown-ups only');
  const text = (await dialog.textContent()) ?? '';
  const [, a, b] = text.match(/(\d+) × (\d+)/)!;
  await dialog.getByRole('button', { name: String(Number(a) * Number(b)), exact: true }).tap();
  await expect(page).toHaveURL(/kasama\.html\?tab=today&guest=1/);
  await page.getByRole('button', { name: /Grow|Lago/ }).tap();
  await expect(page.getByText('Grow is for members')).toBeVisible();
});

test('Grow a Garden: only good soil grows, then water and sun bring a harvest', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('omnes.audience', 'children');
    sessionStorage.setItem('omnes.bibleOpened', '1');
  });
  await page.goto('/');
  await page.getByTestId('hub-games').tap();
  await page.getByTestId('game-garden').tap();
  await page.getByTestId('patch-path').tap();
  await expect(page.getByTestId('garden-message')).toContainText('birds');
  await page.getByTestId('patch-good').tap();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /Water/ }).tap();
  await expect(page.getByTestId('garden-message')).toContainText('harvest');
});

test('Play together: Team Ark fills up with right answers', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('omnes.audience', 'children');
    sessionStorage.setItem('omnes.bibleOpened', '1');
  });
  await page.goto('/');
  await page.getByTestId('hub-together').tap();
  await page.getByTestId('mode-match').tap();
  for (let i = 0; i < 8; i++) {
    await page.locator('section.card button').first().tap();
  }
  await expect(page.getByText('Great game!')).toBeVisible();
});
