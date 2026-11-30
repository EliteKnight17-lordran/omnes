import { expect, solveScene, test, gotoExplore } from './helpers';

/**
 * The phone's Back button and the in-app Back button step back through the
 * story instead of leaving the app.
 */

test('phone Back returns to the previous scene, then Home', async ({ page }) => {
  await gotoExplore(page);
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  const progress = page.getByTestId('scene-progress');

  await expect(progress).toHaveText('Scene 1 of 7');
  await solveScene(page);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(progress).toHaveText('Scene 2 of 7');

  await page.goBack();
  await expect(progress).toHaveText('Scene 1 of 7');
  // Progress on a finished scene is kept, so Next is still available.
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeEnabled();

  await page.goBack();
  await expect(page.getByRole('button', { name: 'Start Adventure' })).toBeVisible();
  expect(page.url()).toContain('localhost');
});

test('in-app Back steps back one scene, and on the first scene goes Home', async ({ page }) => {
  await gotoExplore(page);
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  const progress = page.getByTestId('scene-progress');
  const back = page.getByRole('button', { name: 'Back', exact: true });

  await solveScene(page);
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(progress).toHaveText('Scene 2 of 7');

  await back.click();
  await expect(progress).toHaveText('Scene 1 of 7');

  await expect(back).toBeEnabled();
  await back.click();
  await expect(page.getByRole('button', { name: 'Start Adventure' })).toBeVisible();
});
