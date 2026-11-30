import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * Full playthrough of "David and Goliath": Home, four Scenes, Reflection, then
 * the Badge on Home. Requirements 19.1-19.4, 11.1.
 */

type Input = 'touch' | 'mouse' | 'keyboard';

async function activate(page: Page, target: Locator, input: Input) {
  if (input === 'touch') await target.tap();
  else if (input === 'keyboard') {
    await target.focus();
    await page.keyboard.press('Enter');
  } else await target.click();
}

async function playthrough(page: Page, input: Input) {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Bible Story Quest' })).toBeVisible();
  await expect(page.getByTestId('story-card')).toHaveCount(2);
  await expect(page.getByTestId('story-badge')).toHaveCount(0);

  await activate(page, page.getByRole('button', { name: 'Start Adventure' }), input);
  const progress = page.getByTestId('scene-progress');
  const next = page.getByRole('button', { name: 'Next', exact: true });

  // Scene 1: sheep herding. Pick a sheep, then pick the flock.
  await expect(progress).toHaveText('Scene 1 of 4');
  await expect(next).toBeDisabled();
  for (let i = 1; i <= 5; i++) {
    await activate(page, page.getByTestId(`sheep-${i}`), input);
    await activate(page, page.getByTestId('flock-area'), input);
  }
  await expect(page.getByTestId('flock-count')).toHaveText('5 of 5 sheep in the flock');
  await expect(next).toBeEnabled();
  await activate(page, next, input);

  // Scene 2: choice. A wrong answer keeps Next disabled, then the trusting answer completes it.
  await expect(progress).toHaveText('Scene 2 of 4');
  await expect(next).toBeDisabled();
  await activate(page, page.getByRole('button', { name: 'Hide and wait for someone else' }), input);
  await expect(page.getByTestId('choice-feedback')).toContainText('Try another answer');
  await expect(next).toBeDisabled();
  await activate(page, page.getByRole('button', { name: 'Trust God to help me' }), input);
  await expect(next).toBeEnabled();
  await activate(page, next, input);

  // Scene 3: stone collecting. A distraction gives a hint and does not count.
  await expect(progress).toHaveText('Scene 3 of 4');
  await expect(next).toBeDisabled();
  await activate(page, page.getByTestId('distraction-1'), input);
  await expect(page.getByTestId('pouch-count')).toContainText('0 of 5');
  for (let i = 1; i <= 5; i++) {
    await activate(page, page.getByTestId(`stone-${i}`), input);
  }
  await expect(page.getByTestId('pouch-count')).toContainText('5 of 5');
  await expect(next).toBeEnabled();
  await activate(page, next, input);

  // Scene 4: sling. Throw repeatedly (no attempt limit) until a throw lands.
  await expect(progress).toHaveText('Scene 4 of 4');
  await expect(next).toBeDisabled();
  const throwButton = page.getByRole('button', { name: 'Throw the stone' });
  const message = page.getByTestId('sling-message');
  for (let attempt = 0; attempt < 40; attempt++) {
    if (await next.isEnabled()) break;
    // Wait for the moving marker to be inside the target zone, then throw.
    await page
      .waitForFunction(() => {
        const marker = document.querySelector('[data-testid="aim-indicator"]')?.getBoundingClientRect();
        const zone = document.querySelector('[data-testid="target-zone"]')?.getBoundingClientRect();
        if (!marker || !zone) return false;
        const x = marker.left + marker.width / 2;
        return x > zone.left + zone.width * 0.25 && x < zone.right - zone.width * 0.25;
      }, undefined, { timeout: 5_000, polling: 'raf' })
      .catch(() => undefined);
    if (input === 'keyboard') {
      await throwButton.focus();
      await page.keyboard.press('Space');
    } else {
      await activate(page, throwButton, input);
    }
    await page.waitForTimeout(100);
  }
  await expect(message).toContainText('You did it');
  await expect(next).toBeEnabled();
  await activate(page, next, input);

  // Reflection.
  await expect(page.getByRole('heading', { name: 'Time to Reflect' })).toBeVisible();
  await expect(page.getByTestId('reflection-question')).toContainText('What big problem can you ask God to help with?');
  await expect(page.getByTestId('reflection-verse')).toContainText('1 Samuel 17:47');
  await activate(page, page.getByRole('button', { name: 'Finish' }), input);

  // Back on Home with the Badge shown.
  await expect(page.getByRole('heading', { name: 'Bible Story Quest' })).toBeVisible();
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
