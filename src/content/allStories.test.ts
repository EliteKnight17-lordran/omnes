import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseStory } from './parseStory';

/** Every story listed in the index parses, and choice scenes have exactly one trusting answer. */
const dir = join(__dirname, '../../public/content/stories');
const index = JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8')) as { id: string; file: string }[];

describe('all stories', () => {
  it('has 10 stories with unique ids', () => {
    expect(index).toHaveLength(10);
    expect(new Set(index.map((s) => s.id)).size).toBe(10);
  });
  for (const entry of index) {
    it(`${entry.id} is valid`, () => {
      const raw = readFileSync(join(dir, entry.file), 'utf8');
      const result = parseStory(raw);
      expect(result.ok ? null : result, entry.id).toBeNull();
      if (!result.ok) return;
      expect(result.value.id).toBe(entry.id);
      for (const scene of result.value.scenes) {
        if (scene.type === 'choice') expect(scene.options.filter((o) => o.trustsGod), scene.id).toHaveLength(1);
      }
    });
  }
});
