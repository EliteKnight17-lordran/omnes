import { expect, test } from '@playwright/test';

/**
 * The phone's Back button and the in-app Back button step back through the
 * story instead of leaving the app.
 */

async function finishSheepScene(page: import('@playwright/test').Page) {
  for (let i = 1; i <= 5; i++) {
    await page.getByTestId(`sheep-${i}`).click();
    await page.getByTestId('flock-area').click();
  }
}

test('phone Back returns to the previous scene, then Home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  const progress = page.getByTestId('scene-progress');

  await expect(progress).toHaveText('Scene 1 of 4');
  await finishSheepScene(page);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(progress).toHaveText('Scene 2 of 4');

  await page.goBack();
  await expect(progress).toHaveText('Scene 1 of 4');
  // Progress on a finished scene is kept, so Next is still available.
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeEnabled();

  await page.goBack();
  await expect(page.getByRole('button', { name: 'Start Adventure' })).toBeVisible();
  expect(page.url()).toContain('localhost');
});

test('in-app Back steps back one scene, and on the first scene goes Home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  const progress = page.getByTestId('scene-progress');
  const back = page.getByRole('button', { name: 'Back', exact: true });

  await finishSheepScene(page);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(progress).toHaveText('Scene 2 of 4');

  await back.click();
  await expect(progress).toHaveText('Scene 1 of 4');

  await expect(back).toBeEnabled();
  await back.click();
  await expect(page.getByRole('button', { name: 'Start Adventure' })).toBeVisible();
});
