import type { Page } from '@playwright/test';
import { DAVID_SCENES, activate, expect, solveScene, test, type Input, gotoExplore } from './helpers';

/**
 * Full playthrough of "David and Goliath": Home, seven Scenes, Reflection, then
 * the Badge on Home, with touch, keyboard, and mouse. Requirements 19.1-19.4, 11.1.
 */

async function playthrough(page: Page, input: Input) {
  await gotoExplore(page);
  await expect(page.getByRole('heading', { name: 'Explore the Bible' })).toBeVisible();
  await expect(page.getByTestId('story-card')).toHaveCount(10);
  await expect(page.getByTestId('story-badge')).toHaveCount(0);

  await activate(page, page.getByRole('button', { name: 'Start Adventure' }), input);
  const progress = page.getByTestId('scene-progress');
  const next = page.getByRole('button', { name: 'Next', exact: true });

  for (let n = 1; n <= DAVID_SCENES; n++) {
    await expect(progress).toHaveText(`Scene ${n} of ${DAVID_SCENES}`);
    await expect(page.getByTestId('scene-verse')).toBeVisible();
    const title = await page.getByRole('heading', { level: 2 }).textContent();

    if (title === 'The Giant') {
      // A wrong answer gives a gentle hint and keeps Next disabled.
      await expect(next).toBeDisabled();
      await activate(page, page.getByRole('button', { name: 'Hide and wait for someone else' }), input);
      await expect(page.getByTestId('choice-feedback')).toContainText('Try another answer');
      await expect(next).toBeDisabled();
    }
    if (title === 'Five Smooth Stones') {
      // A distraction gives a hint and does not count.
      await activate(page, page.getByTestId('distraction-1'), input);
      await expect(page.getByTestId('pouch-count')).toContainText('0 of 5');
    }

    await solveScene(page, input);
    if (title === 'God Looks at the Heart') {
      await expect(page.getByTestId('reveal-progress')).toHaveText('God chose David, the youngest, a shepherd boy!');
    }
    await activate(page, next, input);
  }

  // Reflection.
  await expect(page.getByRole('heading', { name: 'Time to Reflect' })).toBeVisible();
  await expect(page.getByTestId('reflection-question')).toContainText('What big problem can you ask God to help with?');
  await expect(page.getByTestId('reflection-verse')).toContainText('1 Samuel 17:47');
  await activate(page, page.getByRole('button', { name: 'Finish' }), input);

  // My journey shows the level, then Explore shows the Badge.
  await expect(page.getByRole('heading', { name: 'My journey' })).toBeVisible();
  await expect(page.getByTestId('journey-level')).toContainText('Level 2');
  await gotoExplore(page);
  await expect(page.getByTestId('story-badge')).toBeVisible();
  await expect(page.getByTestId('story-badge')).toContainText('Badge earned');
}

test.describe('David and Goliath playthrough', () => {
  test.describe('touch on a phone viewport', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    test('completes with taps', async ({ page }) => {
      await playthrough(page, 'touch');
    });
  });

  test.describe('keyboard on desktop', () => {
    test.use({ viewport: { width: 1280, height: 800 } });
    test('completes with the keyboard only', async ({ page }) => {
      await playthrough(page, 'keyboard');
    });
  });

  test.describe('mouse on desktop', () => {
    test.use({ viewport: { width: 1280, height: 800 } });
    test('completes with mouse clicks', async ({ page }) => {
      await playthrough(page, 'mouse');
    });
  });
});
