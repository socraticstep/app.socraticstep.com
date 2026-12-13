import { describe, expect, it } from 'vitest';
import { Sharpness, SharpMode } from '../../src/game/core/sharpness';

/** Feeds frames of the given length for the given number of milliseconds. */
function run(s: Sharpness, start: number, ms: number, frame: number, saver = false): number {
  let t = start;
  let r = s.ratio();
  for (; t < start + ms; t += frame) r = s.frame(t, saver);
  return r;
}

describe('Sharpness', () => {
  it('starts at the device best, capped at 1.75', () => {
    expect(new Sharpness({ dpr: () => 3, low: false }).ratio()).toBe(1.75);
    expect(new Sharpness({ dpr: () => 3, low: true }).ratio()).toBe(1.5);
    expect(new Sharpness({ dpr: () => 1, low: false }).ratio()).toBe(1);
  });

  it('steps down while frames are slow, never under 0.75', () => {
    const s = new Sharpness({ dpr: () => 2, low: false });
    expect(run(s, 0, 2100, 40)).toBe(1.5);
    expect(run(s, 2100, 30000, 40)).toBe(0.75);
  });

  it('climbs back after three quick windows in a row', () => {
    const s = new Sharpness({ dpr: () => 2, low: false });
    run(s, 0, 4200, 40);
    const low = s.ratio();
    const after = run(s, 4200, 8000, 16);
    expect(after).toBe(low + 0.25);
  });

  it('holds still in Sharp and Faster modes', () => {
    const s = new Sharpness({ dpr: () => 3, low: false });
    s.mode = SharpMode.Sharp;
    expect(run(s, 0, 10000, 50)).toBe(2);
    s.mode = SharpMode.Faster;
    expect(s.ratio()).toBe(1);
  });

  it('accepts 30 fps as smooth in battery saver', () => {
    const s = new Sharpness({ dpr: () => 2, low: false });
    expect(run(s, 0, 10000, 33.4, true)).toBe(1.75);
  });

  it('ignores long gaps such as a hidden tab', () => {
    const s = new Sharpness({ dpr: () => 2, low: false });
    let t = 0;
    for (let i = 0; i < 200; i++) s.frame((t += i % 2 ? 16 : 5000));
    expect(s.ratio()).toBe(1.75);
  });

  it('reset starts Auto from the best again', () => {
    const s = new Sharpness({ dpr: () => 2, low: false });
    run(s, 0, 20000, 40);
    s.reset();
    expect(s.ratio()).toBe(1.75);
  });
});
