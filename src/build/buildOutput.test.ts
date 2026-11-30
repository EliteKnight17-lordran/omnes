// @vitest-environment node
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

/** Validates: Requirements 16.1, 16.2 */
const root = resolve(__dirname, '../..');
const dist = join(root, 'dist');

describe('build output', () => {
  beforeAll(() => {
    // Produce a fresh build so the checks never run against stale output.
    execSync('npx vite build', { cwd: root, stdio: 'pipe' });
  }, 170_000);

  it('emits a manifest with the required PWA fields', () => {
    const manifest = JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8'));
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.theme_color).toBeTruthy();
    expect(manifest.display).toBe('standalone');
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    for (const icon of manifest.icons as { src: string }[]) {
      expect(existsSync(join(dist, icon.src))).toBe(true);
    }
  });

  it('precaches the app shell and every story JSON file', () => {
    const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
    expect(sw).toContain('index.html');
    const stories = readdirSync(join(dist, 'content', 'stories')).filter((f) => f.endsWith('.json'));
    expect(stories).toContain('index.json');
    expect(stories.length).toBeGreaterThan(1);
    for (const file of stories) {
      expect(sw).toContain(`content/stories/${file}`);
    }
  });
});
