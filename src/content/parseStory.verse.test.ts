import { describe, expect, it } from 'vitest';
import { parseStory } from './parseStory';

const story = (scene: Record<string, unknown>) => ({
  id: 's',
  title: 'S',
  scriptureReference: 'Psalm 23',
  scenes: [{ id: 'a', type: 'narration', text: 'Hello.', illustration: '🐑', ...scene }],
  reflection: {
    question: 'Q?',
    prayer: 'Amen.',
    memoryVerse: { text: 'V', reference: 'Psalm 23:1' },
    familyChallenge: 'Talk.',
  },
});

describe('scene verse and tap-reveal done message', () => {
  it('keeps a valid verse', () => {
    const r = parseStory(story({ verse: { text: 'The LORD is my shepherd', reference: 'Psalm 23:1' } }));
    expect(r.ok && r.value.scenes[0].verse).toEqual({ text: 'The LORD is my shepherd', reference: 'Psalm 23:1' });
  });

  it('names the field when the verse has no reference', () => {
    const r = parseStory(story({ verse: { text: 'x' } }), 'f.json');
    expect(r).toMatchObject({ ok: false, invalidField: 'scenes[0].verse.reference' });
  });

  it('leaves verse out when the file has none', () => {
    const r = parseStory(story({}));
    expect(r.ok && 'verse' in r.value.scenes[0]).toBe(false);
  });

  it('keeps a tap-reveal done message', () => {
    const r = parseStory(
      story({ type: 'tap-reveal', prompt: 'Tap', reveals: [{ emoji: '🧒', label: 'David' }], doneMessage: 'God chose David!' }),
    );
    expect(r.ok && r.value.scenes[0].type === 'tap-reveal' && r.value.scenes[0].doneMessage).toBe('God chose David!');
  });
});
