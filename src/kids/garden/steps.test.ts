import { describe, expect, it } from 'vitest';
import { GARDEN_ORDER, GARDEN_STEPS, nextStep } from './steps';

describe('garden steps', () => {
  it('goes plant, water, sun, weeds, harvest, done, and stays done', () => {
    const seen = ['plant' as const];
    let s = nextStep('plant');
    while (s !== 'done') {
      seen.push(s as never);
      s = nextStep(s);
    }
    expect([...seen, s]).toEqual(GARDEN_ORDER);
    expect(nextStep('done')).toBe('done');
    expect(GARDEN_STEPS).toBe(4);
  });
});
