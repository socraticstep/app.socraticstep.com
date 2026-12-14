import { describe, expect, it } from 'vitest';
import { makeCourse, ordinal, posAt, racePay, rivalTimes, runsToday } from '../../src/game/rules/races';

const square = [
  { x: 0, z: 0 },
  { x: 100, z: 0 },
  { x: 100, z: 100 },
  { x: 0, z: 100 },
  { x: 0, z: 0 }
];

describe('race course', () => {
  it('takes the whole time to drive and measures its length', () => {
    const c = makeCourse(square, 60);
    expect(c.L).toBe(400);
    expect(c.t[c.t.length - 1]).toBeCloseTo(60, 6);
    expect(posAt(c, 0)).toMatchObject({ x: 0, z: 0, s: 0, done: false });
    expect(posAt(c, 60)).toMatchObject({ x: 0, z: 0, s: 400, done: true });
    const mid = posAt(c, 30);
    expect(mid.s).toBeGreaterThan(150);
    expect(mid.s).toBeLessThan(250);
  });
  it('is driven slower next to turns', () => {
    const c = makeCourse(
      [
        { x: 0, z: 0 },
        { x: 100, z: 0 },
        { x: 200, z: 0 },
        { x: 200, z: 100 }
      ],
      30
    );
    const straight = (c.t[1] as number) - (c.t[0] as number);
    const corner = (c.t[2] as number) - (c.t[1] as number);
    expect(corner).toBeGreaterThan(straight);
  });
  it('moves forward all the time', () => {
    const c = makeCourse(square, 40);
    let last = -1;
    for (let t = 0; t <= 40; t += 0.5) {
      const p = posAt(c, t);
      expect(p.s).toBeGreaterThanOrEqual(last);
      last = p.s;
    }
  });
});

describe('rivals', () => {
  it('race near the medal times, fastest first', () => {
    const par = [120, 92, 74];
    for (const v of [0, 0.5, 1]) {
      const t = rivalTimes(par, () => v);
      expect(t).toHaveLength(3);
      expect(t[0]).toBeLessThanOrEqual(t[1] as number);
      expect(t[1]).toBeLessThanOrEqual(t[2] as number);
      expect(t[0]).toBeGreaterThan(74 * 0.98);
      expect(t[2]).toBeLessThan(120);
    }
  });
});

describe('race pay', () => {
  it('pays by place and less for repeats on the same day', () => {
    const base = { medal: 0, oldMedal: 0, medalPay: [100, 180, 300] };
    expect(racePay({ ...base, place: 1, runs: 0 }).total).toBe(120);
    expect(racePay({ ...base, place: 2, runs: 0 }).total).toBe(70);
    expect(racePay({ ...base, place: 4, runs: 0 }).total).toBe(0);
    expect(racePay({ ...base, place: 1, runs: 1 }).total).toBe(72);
    expect(racePay({ ...base, place: 1, runs: 9 }).total).toBe(24);
  });
  it('adds a new medal once, at full value', () => {
    expect(racePay({ place: 1, medal: 3, oldMedal: 1, medalPay: [100, 180, 300], runs: 2 })).toEqual({
      place: 42,
      medal: 300,
      total: 342
    });
    expect(racePay({ place: 1, medal: 3, oldMedal: 3, medalPay: [100, 180, 300], runs: 0 }).medal).toBe(0);
    expect(racePay({ place: 1, medal: 1, oldMedal: 0, medalPay: [100, 180, 300], runs: 0, live: 2 }).total).toBe(440);
  });
  it('counts runs only for today', () => {
    expect(runsToday(undefined, 3)).toBe(0);
    expect(runsToday({ d: 2, n: 5 }, 3)).toBe(0);
    expect(runsToday({ d: 3, n: 2 }, 3)).toBe(2);
    expect(ordinal(1)).toBe('1st');
    expect(ordinal(4)).toBe('4th');
  });
});
