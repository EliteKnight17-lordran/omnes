import { test as base, expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared e2e helpers. The app first asks "Child or Adult?"; these story tests
 * are about the children's side, so every page starts with Child chosen.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      localStorage.setItem('omnes.audience', 'children');
      sessionStorage.setItem('omnes.bibleOpened', '1');
    sessionStorage.setItem('omnes.intro', '1');
    });
    await use(page);
  },
});
export { expect };

/** Open the kids' app and go to Explore the Bible (the story list). */
let visit = 0;
export async function gotoExplore(page: Page) {
  // A fresh URL starts a fresh history entry, so the app opens on the kids' home.
  await page.goto(`/?visit=${++visit}`);
  await page.getByTestId('hub-explore').click();
  await expect(page.getByRole('heading', { name: 'Explore the Bible' })).toBeVisible();
}

export type Input = 'touch' | 'mouse' | 'keyboard';

export async function activate(page: Page, target: Locator, input: Input = 'mouse') {
  if (input === 'touch') await target.tap();
  else if (input === 'keyboard') {
    await target.focus();
    await page.keyboard.press('Enter');
  } else await target.click();
}

/** The answers that trust God, one per choice scene. */
const TRUSTING = /^(Trust God to help me|His staff, his sling, and God's help|Thank You, God, for making everything!)$/;

/** Finish whatever activity the current scene has, the way a child would. */
export async function solveScene(page: Page, input: Input = 'mouse') {
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await page.getByTestId('scene-progress').waitFor();
  await page.waitForTimeout(50);

  if (await page.getByTestId('reveal-tap').count()) {
    const tap = page.getByTestId('reveal-tap');
    while (await tap.isEnabled()) await activate(page, tap, input);
  } else if (await page.getByTestId('sheep-field').count()) {
    for (let i = 1; i <= 5; i++) {
      await activate(page, page.getByTestId(`sheep-${i}`), input);
      await activate(page, page.getByTestId('flock-area'), input);
    }
    await expect(page.getByTestId('flock-count')).toHaveText('5 of 5 sheep in the flock');
  } else if (await page.getByTestId('stone-1').count()) {
    for (let i = 1; i <= 5; i++) await activate(page, page.getByTestId(`stone-${i}`), input);
  } else if (await page.getByTestId('sling-game').count()) {
    await throwSling(page, input);
  } else if (await page.getByRole('button', { name: TRUSTING }).count()) {
    await activate(page, page.getByRole('button', { name: TRUSTING }), input);
  }
  await expect(next).toBeEnabled();
}

/** Spin with the button, wait for the stone to reach the golden zone, then let go. */
export async function throwSling(page: Page, input: Input = 'mouse') {
  const next = page.getByRole('button', { name: 'Next', exact: true });
  for (let attempt = 0; attempt < 15 && !(await next.isEnabled()); attempt++) {
    await activate(page, page.getByRole('button', { name: 'Spin the sling' }), input);
    await page.waitForTimeout(1700); // one full turn for full power
    await page
      .waitForFunction(
        () => document.querySelector('[data-testid="sling-game"]')?.getAttribute('data-on-target') === 'true',
        undefined,
        { timeout: 5_000, polling: 'raf' },
      )
      .catch(() => undefined);
    await activate(page, page.getByRole('button', { name: 'Throw the stone' }), input);
    await page.waitForTimeout(150);
  }
  await expect(page.getByTestId('sling-message')).toContainText('You did it');
}

export const DAVID_SCENES = 7;

/** Play every scene of the open story, checking "Scene n of total" on the way. */
export async function playAllScenes(page: Page, total: number, input: Input = 'mouse') {
  const progress = page.getByTestId('scene-progress');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  for (let n = 1; n <= total; n++) {
    await expect(progress).toHaveText(`Scene ${n} of ${total}`);
    await solveScene(page, input);
    await activate(page, next, input);
  }
}
