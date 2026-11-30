import type { Page } from '@playwright/test';
import { DAVID_SCENES, expect, solveScene, test, gotoExplore } from './helpers';

/**
 * Responsive layout checks at 360, 768 and 1280 px widths in portrait and
 * landscape. Requirements 10.1, 10.2, 10.3, 10.4 (18px text), 11.5 (48px targets).
 */

const viewports = [
  { name: '360 portrait', width: 360, height: 640 },
  { name: '360 landscape', width: 640, height: 360 },
  { name: '768 portrait', width: 768, height: 1024 },
  { name: '768 landscape', width: 1024, height: 768 },
  { name: '1280 landscape', width: 1280, height: 800 },
  { name: '1280 portrait', width: 800, height: 1280 },
];

async function audit(page: Page, label: string) {
  const result = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflowX = doc.scrollWidth - window.innerWidth;
    const small: string[] = [];
    const controls = document.querySelectorAll<HTMLElement>(
      'button, a[href], [role="button"], input, select, textarea',
    );
    controls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (r.width === 0 || r.height === 0 || style.visibility === 'hidden' || style.display === 'none') return;
      if (r.width < 47.5 || r.height < 47.5) {
        small.push(`${el.tagName} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
    });
    const smallText: string[] = [];
    const bodySize = parseFloat(getComputedStyle(document.body).fontSize);
    document.querySelectorAll<HTMLElement>('p, li, h1, h2, h3, button, a[href]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || !(el.textContent || '').trim()) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (size < 17.99) smallText.push(`${el.tagName} "${(el.textContent || '').trim().slice(0, 30)}" ${size}px`);
    });
    return { overflowX, small, smallText, bodySize };
  });
  expect(result.overflowX, `${label}: horizontal overflow`).toBeLessThanOrEqual(0);
  expect(result.small, `${label}: touch targets under 48px`).toEqual([]);
  expect(result.bodySize, `${label}: body font size`).toBeGreaterThanOrEqual(18);
  expect(result.smallText, `${label}: text under 18px`).toEqual([]);
}

for (const vp of viewports) {
  test(`layout at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await gotoExplore(page);
    await expect(page.getByRole('heading', { name: 'Explore the Bible' })).toBeVisible();
    await audit(page, `${vp.name} home`);

    await page.getByRole('button', { name: 'Start Adventure' }).click();
    const next = page.getByRole('button', { name: 'Next', exact: true });

    for (let n = 1; n <= DAVID_SCENES; n++) {
      await expect(page.getByTestId('scene-progress')).toHaveText(`Scene ${n} of ${DAVID_SCENES}`);
      const title = (await page.getByRole('heading', { level: 2 }).textContent()) ?? `scene ${n}`;
      await audit(page, `${vp.name} ${title}`);
      if (title === 'The Giant') {
        await page.getByRole('button', { name: 'Hide and wait for someone else' }).click();
        await expect(page.getByTestId('choice-feedback')).toBeVisible();
        await audit(page, `${vp.name} choice feedback`);
      }
      await solveScene(page);
      await audit(page, `${vp.name} ${title} complete`);
      await next.click();
    }

    await expect(page.getByRole('heading', { name: 'Time to Reflect' })).toBeVisible();
    await audit(page, `${vp.name} reflection`);
  });
}
