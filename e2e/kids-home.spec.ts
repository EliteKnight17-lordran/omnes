import { test as base, expect } from '@playwright/test';

/** The new front door: guest login, four sections, the grown-up check, and the kids' Bible. */
const test = base;
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test('opening, then guest picks Kids, taps the Bible, and reaches the open-book home', async ({ page }) => {
  await page.goto('/');
  // The opening: a black screen, tap, "Let there be light", then the front door.
  await page.getByTestId('intro').tap();
  await expect(page.getByTestId('intro')).toContainText('Let there be light');
  await expect(page.getByTestId('intro')).toHaveCount(0, { timeout: 6000 });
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
  await page.addInitScript(() => sessionStorage.setItem('omnes.intro', '1'));
  await page.goto('/');
  await page.getByTestId('guest').tap();
  await page.getByTestId('section-adults').tap();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Grown-ups only');
  const text = (await dialog.textContent()) ?? '';
  const [, a, b] = text.match(/(\d+) × (\d+)/)!;
  await dialog.getByRole('button', { name: String(Number(a) * Number(b)), exact: true }).tap();
  await expect(page).toHaveURL(/kasama\.html\?tab=today&who=adults&guest=1/);
  await page.getByRole('button', { name: /Grow|Lago/ }).tap();
  await expect(page.getByText('Grow is for members')).toBeVisible();
});

test('Grow a Garden: only good soil grows, then water, sun, weeding and gathering bring a harvest', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('omnes.audience', 'children');
    sessionStorage.setItem('omnes.bibleOpened', '1');
    sessionStorage.setItem('omnes.intro', '1');
  });
  await page.goto('/');
  await page.getByTestId('hub-games').tap();
  await page.getByTestId('game-garden').tap();
  await page.getByTestId('patch-path').tap();
  await expect(page.getByTestId('garden-message')).toContainText('birds');
  await page.getByTestId('patch-good').tap();
  await page.getByRole('button', { name: 'Water the plant' }).tap();
  await page.getByRole('button', { name: 'Move the clouds' }).tap();
  for (let i = 0; i < 4; i++) await page.getByTestId(`weed-${i}`).tap({ force: true });
  await page.getByRole('button', { name: 'Gather the harvest' }).tap();
  await expect(page.getByTestId('garden-message')).toContainText('harvest');
});

test('Sunday school play: the teacher starts it, then a friendly match finishes', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('omnes.audience', 'children');
    sessionStorage.setItem('omnes.bibleOpened', '1');
    sessionStorage.setItem('omnes.intro', '1');
  });
  await page.goto('/');
  await page.getByTestId('hub-together').tap();
  await expect(page.getByText('This game is for Sunday school')).toBeVisible();
  await page.getByTestId('teacher-start').tap();
  await page.getByTestId('mode-match').tap();
  for (let i = 0; i < 8; i++) {
    await page.locator('section.card button').first().tap();
  }
  await expect(page.getByText('Great game!')).toBeVisible();
});

test('a parent sees their child’s progress in the Kids tab; Me holds their role', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'bible-story-quest:progress',
      JSON.stringify({ version: 1, badges: [{ storyId: 'david-and-goliath', completedAt: '2026-11-30' }], soundOn: false }),
    ),
  );
  await page.goto('/kasama.html?tab=today&who=adults');
  await expect(page.locator('nav')).toContainText('Me');
  await expect(page.locator('nav')).not.toContainText('Live');
  await page.locator('nav button[data-t="access"]').tap();
  await page.getByRole('radio', { name: /Parent/ }).tap();
  await page.locator('nav button[data-t="kids"]').tap();
  await expect(page.getByText('Your child on this phone')).toBeVisible();
  await expect(page.getByText('David and Goliath', { exact: false }).first()).toBeVisible();
});
