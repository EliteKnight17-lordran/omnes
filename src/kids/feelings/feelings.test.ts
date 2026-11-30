import { describe, expect, it } from 'vitest';
import { FEELINGS } from './feelings';

describe('Kumusta ka feelings', () => {
  it('each feeling has English and Tagalog names, kind words, a verse with a reference, and a prayer', () => {
    const ids = new Set(FEELINGS.map((f) => f.id));
    expect(ids.size).toBe(FEELINGS.length);
    for (const f of FEELINGS) {
      expect(f.en && f.tl && f.comfort && f.prayer).toBeTruthy();
      expect(f.verse.text.length).toBeGreaterThan(10);
      expect(f.verse.ref).toMatch(/\d+:\d+$/);
      expect(f.verse.text).not.toMatch(/Yahweh/);
    }
  });
});
