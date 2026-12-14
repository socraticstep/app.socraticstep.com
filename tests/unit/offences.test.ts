import { describe, expect, it } from 'vitest';
import { decayPoints, fineAmount, FINES, mayFine, recordFine, type FineStats } from '../../src/game/rules/offences';

describe('fineAmount', () => {
  it('uses the table', () => {
    expect(fineAmount('speed', 0)).toBe(60);
    expect(fineAmount('red', 0)).toBe(FINES.red.f);
  });
  it('adds extra, then applies teacher discount and live tuning', () => {
    expect(fineAmount('speed', 40)).toBe(100);
    expect(fineAmount('speed', 40, { perk: 'teacher' })).toBe(75);
    expect(fineAmount('speed', 0, { live: 2 })).toBe(120);
  });
  it('halves crash fines in a tough car only', () => {
    expect(fineAmount('crash', 0, { tough: true })).toBe(60);
    expect(fineAmount('speed', 0, { tough: true })).toBe(60);
  });
});

describe('mayFine', () => {
  it('waits 10 seconds between the same offence', () => {
    const last = { speed: 100 };
    expect(mayFine('speed', last, 105, false)).toBe(false);
    expect(mayFine('speed', last, 110, false)).toBe(true);
    expect(mayFine('red', last, 105, false)).toBe(true);
  });
  it('ignores speeding, red lights and pavements in a race', () => {
    expect(mayFine('speed', {}, 0, true)).toBe(false);
    expect(mayFine('crash', {}, 0, true)).toBe(true);
  });
});

describe('recordFine', () => {
  it('takes credits, adds points and logs it', () => {
    const s: FineStats = { cr: 500 };
    const t = recordFine(s, { n: 'Speeding', f: 60, p: 2, by: 'camera' }, 1000, '08:00');
    expect(s).toMatchObject({ cr: 440, pts: 2, fines: 60, lastOff: 1000 });
    expect(s.log?.[0]).toEqual({ n: 'Speeding', f: 60, p: 2, by: 'camera', at: '08:00' });
    expect(t.susp).toBeUndefined();
  });
  it('suspends at 12 points for 6 game hours and resets points', () => {
    const s: FineStats = { cr: 0, pts: 10 };
    const t = recordFine(s, { n: 'Red', f: 150, p: 3 }, 2000, '09:00');
    expect(s.pts).toBe(0);
    expect(s.susp).toBe(2360);
    expect(t.susp).toBe(2360);
  });
  it('owes what it cannot take, and never goes below zero', () => {
    const s: FineStats = { cr: 100 };
    const t = recordFine(s, { n: 'Caught while wanted', f: 500, p: 0, by: 'police' }, 10, '10:00');
    expect(s).toMatchObject({ cr: 0, debt: 400, fines: 500 });
    expect(t.owed).toBe(400);
  });
  it('keeps only the last 12 log entries', () => {
    const s: FineStats = { cr: 0 };
    for (let i = 0; i < 20; i++) recordFine(s, { n: 'x' + i, f: 1, p: 0 }, i, '');
    expect(s.log).toHaveLength(12);
    expect(s.log?.[0]?.n).toBe('x19');
  });
});

describe('decayPoints', () => {
  it('removes one point after 3 clean game hours', () => {
    const s: FineStats = { cr: 0, pts: 2, lastOff: 0 };
    expect(decayPoints(s, 180)).toBe(false);
    expect(decayPoints(s, 181)).toBe(true);
    expect(s).toMatchObject({ pts: 1, lastOff: 181 });
  });
  it('does nothing at zero points', () => {
    expect(decayPoints({ cr: 0, pts: 0 }, 9999)).toBe(false);
  });
});
