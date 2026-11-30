import { expect, test, gotoExplore } from './helpers';

/**
 * Creation (Genesis 1:1-2:3) end to end on a phone viewport. David and Goliath
 * is marked finished first, because Creation unlocks after it.
 */
test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });

test('Creation plays from darkness to the seventh day', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'bible-story-quest:progress',
      JSON.stringify({
        version: 1,
        badges: [{ storyId: 'david-and-goliath', completedAt: '2026-11-30' }],
        soundOn: false,
      }),
    );
  });
  await gotoExplore(page);
  await page.getByRole('button', { name: 'Start Adventure' }).tap();

  const progress = page.getByTestId('scene-progress');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const tapButton = page.getByTestId('reveal-tap');

  // Day 1 starts dark; the first tap brings light.
  await expect(progress).toHaveText('Scene 1 of 7');
  await expect(page.getByTestId('reveal-area')).toHaveAccessibleName(/Darkness/);
  await expect(next).toBeDisabled();
  await tapButton.tap();
  await expect(page.getByTestId('reveal-1')).toContainText('Light!');

  // Days 1 to 6: tap until everything is revealed, then go on.
  for (let scene = 1; scene <= 6; scene++) {
    await expect(progress).toHaveText(`Scene ${scene} of 7`);
    while (await tapButton.isEnabled()) await tapButton.tap();
    await expect(page.getByTestId('reveal-progress')).toHaveText('And God saw that it was good!');
    await expect(next).toBeEnabled();
    await next.tap();
  }

  // Day 7: a gentle choice.
  await expect(progress).toHaveText('Scene 7 of 7');
  await page.getByRole('button', { name: 'Thank You, God, for making everything!' }).tap();
  await expect(next).toBeEnabled();
  await next.tap();

  await expect(page.getByText('Genesis 1:31')).toBeVisible();
});
