import { expect, test, type Page } from '@playwright/test';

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

async function playSling(page: Page) {
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const throwButton = page.getByRole('button', { name: 'Throw the stone' });
  for (let attempt = 0; attempt < 40; attempt++) {
    if (await next.isEnabled()) break;
    await page
      .waitForFunction(() => {
        const marker = document.querySelector('[data-testid="aim-indicator"]')?.getBoundingClientRect();
        const zone = document.querySelector('[data-testid="target-zone"]')?.getBoundingClientRect();
        if (!marker || !zone) return false;
        const x = marker.left + marker.width / 2;
        return x > zone.left + zone.width * 0.25 && x < zone.right - zone.width * 0.25;
      }, undefined, { timeout: 5_000, polling: 'raf' })
      .catch(() => undefined);
    await throwButton.click();
    await page.waitForTimeout(100);
  }
}

for (const vp of viewports) {
  test(`layout at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Bible Story Quest' })).toBeVisible();
    await audit(page, `${vp.name} home`);

    await page.getByRole('button', { name: 'Start Adventure' }).click();
    const next = page.getByRole('button', { name: 'Next', exact: true });

    await expect(page.getByTestId('scene-progress')).toHaveText('Scene 1 of 4');
    await audit(page, `${vp.name} sheep scene`);
    for (let i = 1; i <= 5; i++) {
      await page.getByTestId(`sheep-${i}`).click();
      await page.getByTestId('flock-area').click();
    }
    await expect(next).toBeEnabled();
    await next.click();

    await expect(page.getByTestId('scene-progress')).toHaveText('Scene 2 of 4');
    await audit(page, `${vp.name} choice scene`);
    await page.getByRole('button', { name: 'Hide and wait for someone else' }).click();
    await expect(page.getByTestId('choice-feedback')).toBeVisible();
    await audit(page, `${vp.name} choice feedback`);
    await page.getByRole('button', { name: 'Trust God to help me' }).click();
    await expect(next).toBeEnabled();
    await next.click();

    await expect(page.getByTestId('scene-progress')).toHaveText('Scene 3 of 4');
    await audit(page, `${vp.name} stones scene`);
    for (let i = 1; i <= 5; i++) await page.getByTestId(`stone-${i}`).click();
    await expect(next).toBeEnabled();
    await next.click();

    await expect(page.getByTestId('scene-progress')).toHaveText('Scene 4 of 4');
    await audit(page, `${vp.name} sling scene`);
    await playSling(page);
    await expect(next).toBeEnabled();
    await audit(page, `${vp.name} sling complete`);
    await next.click();

    await expect(page.getByRole('heading', { name: 'Time to Reflect' })).toBeVisible();
    await audit(page, `${vp.name} reflection`);
  });
}
