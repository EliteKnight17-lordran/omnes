import { expect, test, gotoExplore } from './helpers';

test('Unlock all opens every story for testing, and can be turned off', async ({ page }) => {
  await gotoExplore(page);
  await expect(page.getByTestId('story-lock')).toHaveCount(9);
  await page.getByTestId('unlock-all').click();
  await expect(page.getByTestId('story-lock')).toHaveCount(0);
  await expect(page.getByTestId('story-badge')).toHaveCount(0); // no badges are faked

  await gotoExplore(page);
  await expect(page.getByTestId('story-lock')).toHaveCount(0);
  await page.getByTestId('story-card').nth(1).click();
  await expect(page.getByTestId('reveal-area')).toHaveAccessibleName(/Darkness/);

  await page.goBack();
  await page.getByTestId('unlock-all').click();
  await expect(page.getByTestId('story-lock')).toHaveCount(9);
});
