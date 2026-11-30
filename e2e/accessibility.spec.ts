import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/**
 * Accessibility and privacy checks. Requirements 12.1-12.5, 14.2, 14.4.
 */

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function expectNoViolations(page: Page) {
  // Let the fade-in transition finish so contrast is measured at full opacity.
  await page.waitForTimeout(800);
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

async function next(page: Page) {
  await page.getByRole('button', { name: 'Next', exact: true }).click();
}

async function completeSheep(page: Page) {
  for (let i = 1; i <= 5; i++) {
    await page.getByTestId(`sheep-${i}`).click();
    await page.getByTestId('flock-area').click();
  }
}

async function completeChoice(page: Page) {
  await page.getByRole('button', { name: 'Trust God to help me' }).click();
}

async function completeStones(page: Page) {
  for (let i = 1; i <= 5; i++) await page.getByTestId(`stone-${i}`).click();
}

async function completeSling(page: Page) {
  const nextButton = page.getByRole('button', { name: 'Next', exact: true });
  for (let attempt = 0; attempt < 40 && !(await nextButton.isEnabled()); attempt++) {
    await page
      .waitForFunction(
        () => {
          const m = document.querySelector('[data-testid="aim-indicator"]')?.getBoundingClientRect();
          const z = document.querySelector('[data-testid="target-zone"]')?.getBoundingClientRect();
          if (!m || !z) return false;
          const x = m.left + m.width / 2;
          return x > z.left + z.width * 0.25 && x < z.right - z.width * 0.25;
        },
        undefined,
        { timeout: 5_000, polling: 'raf' },
      )
      .catch(() => undefined);
    await page.getByRole('button', { name: 'Throw the stone' }).click();
    await page.waitForTimeout(100);
  }
}

test.use({ viewport: { width: 390, height: 844 } });

test('axe finds no violations on any screen, and checks run with no external requests', async ({ page }) => {
  const origin = new URL(test.info().project.use.baseURL ?? 'http://localhost:4173').origin;
  const external: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== origin) external.push(req.url());
  });

  await page.goto('/');
  await expect(page.getByTestId('story-card')).toHaveCount(2);
  await expectNoViolations(page);

  await page.getByRole('button', { name: 'Start Adventure' }).click();
  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 1 of 4');
  await expectNoViolations(page);
  await completeSheep(page);
  await next(page);

  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 2 of 4');
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'Hide and wait for someone else' }).click();
  await expectNoViolations(page);
  await completeChoice(page);
  await next(page);

  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 3 of 4');
  await expectNoViolations(page);
  await completeStones(page);
  await next(page);

  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 4 of 4');
  await expectNoViolations(page);
  await completeSling(page);
  await next(page);

  await expect(page.getByRole('heading', { name: 'Time to Reflect' })).toBeVisible();
  await expectNoViolations(page);
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByTestId('story-badge')).toBeVisible();
  await expectNoViolations(page);

  // Privacy: nothing left the app's own origin (Requirements 14.2, 14.4).
  expect(external).toEqual([]);
});

test('illustrations expose alt text or are hidden from assistive technology', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  await expect(page.getByTestId('scene-progress')).toBeVisible();
  const bad = await page.evaluate(() => {
    const issues: string[] = [];
    document.querySelectorAll('img').forEach((img) => {
      if (img.getAttribute('aria-hidden') !== 'true' && img.getAttribute('alt') === null) issues.push('img without alt');
    });
    document.querySelectorAll('[role="img"]').forEach((el) => {
      if (!el.getAttribute('aria-label')?.trim()) issues.push('role=img without aria-label');
    });
    return issues;
  });
  expect(bad).toEqual([]);
  await expect(page.locator('[role="img"]').first()).toHaveAttribute('aria-label', /\S/);
});

test('keyboard focus is visible on interactive elements', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('story-card')).toHaveCount(2);
  const seen = new Set<string>();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return {
        label: el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 30) ?? '',
        width: s.outlineWidth,
        style: s.outlineStyle,
      };
    });
    if (!info) continue;
    seen.add(info.label);
    expect(info.style).not.toBe('none');
    expect(parseFloat(info.width)).toBeGreaterThanOrEqual(2);
  }
  expect(seen.size).toBeGreaterThan(0);
});

test('sound is off by default and the toggle reflects its state', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Sound' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true');
});

test('live region announces game progress', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  const region = page.getByTestId('live-region');
  await expect(region).toHaveAttribute('aria-live', 'polite');
  await page.getByTestId('sheep-1').click();
  await page.getByTestId('flock-area').click();
  await expect(region).toContainText(/\S/);
});

test('reduced motion: the story is fully playable without transform animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  await page.getByRole('button', { name: 'Start Adventure' }).click();
  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 1 of 4');
  await completeSheep(page);
  await next(page);
  await expect(page.getByTestId('scene-progress')).toHaveText('Scene 2 of 4');
  // The new scene is in place immediately: no slide offset is applied to the heading's ancestors.
  const offsets = await page.evaluate(() => {
    const h = document.querySelector('h2');
    const out: string[] = [];
    for (let el: Element | null = h; el; el = el.parentElement) {
      const t = getComputedStyle(el).transform;
      if (t !== 'none') out.push(t);
    }
    return out;
  });
  expect(offsets.filter((t) => /matrix\(1, 0, 0, 1, (?!0,)/.test(t))).toEqual([]);
});
