import { describe, expect, it } from 'vitest';
import {
  parseSave,
  sanitizeSave,
  saveCode,
  envelope,
  sanitizePassport,
  type SaveCatalog
} from '../../src/game/save/schema';

const cat: SaveCatalog = {
  vehicles: ['arc', 'pip', 'volt'],
  homes: ['hostel', 'loft', 'tower'],
  characters: ['student', 'teacher', 'visitor'],
  avatars: ['p0', 'q3'],
  goals: ['deal', 'race']
};
const base = { started: 1, cr: 500, name: 'Eya', perk: 'student', cars: ['arc', 'pip'], car: 'pip' };

describe('sanitizeSave', () => {
  it('rejects anything that is not a started game', () => {
    expect(sanitizeSave(null, cat)).toBeNull();
    expect(sanitizeSave('x', cat)).toBeNull();
    expect(sanitizeSave({ cr: 5 }, cat)).toBeNull();
  });

  it('keeps a normal save', () => {
    const s = sanitizeSave(base, cat, 1000)!;
    expect(s.cr).toBe(500);
    expect(s.car).toBe('pip');
    expect(s.cars).toEqual(['arc', 'pip']);
    expect(s.home).toBe('hostel');
    expect(s.at).toBe(1000);
  });

  it('clamps numbers and drops unknown ids', () => {
    const s = sanitizeSave(
      {
        ...base,
        cr: 1e12,
        pts: -4,
        h: 99,
        cars: ['ghost', 'volt', 'volt'],
        car: 'ghost',
        perk: 'hacker',
        look: { av: 'zz', top: '#12abef', bot: 'red' }
      },
      cat
    )!;
    expect(s.cr).toBe(1e7);
    expect(s.pts).toBe(0);
    expect(s.h).toBe(23.99);
    expect(s.cars).toEqual(['volt']);
    expect(s.car).toBe('volt');
    expect(s.perk).toBe('visitor');
    expect(s.look).toEqual({ top: '#12abef' });
  });

  it('turns credits below zero into unpaid fines and keeps play time', () => {
    const s = sanitizeSave({ ...base, cr: -300, debt: 50, pm: 5000 }, cat)!;
    expect(s.cr).toBe(0);
    expect(s.debt).toBe(350);
    expect(s.pm).toBe(5000);
    const old = sanitizeSave({ ...base, pm: -1 }, cat)!;
    expect(old.pm).toBeUndefined();
    expect(old.debt).toBe(0);
  });

  it('keeps a held car only if you own it, and the debt start only while owing (v45)', () => {
    const s = sanitizeSave({ ...base, debt: 90, debtAt: 4000, warnAt: 4100, imp: 'arc' }, cat)!;
    expect(s).toMatchObject({ debtAt: 4000, warnAt: 4100, imp: 'arc' });
    const t = sanitizeSave({ ...base, debt: 0, debtAt: 4000, imp: 'volt' }, cat)!;
    expect(t.debtAt).toBeUndefined();
    expect(t.imp).toBeNull();
    expect(sanitizeSave({ ...base, imp: '<x>', warnAt: -5 }, cat)!).toMatchObject({ imp: null });
  });

  it('keeps the runs of each race for the day (v46)', () => {
    const s = sanitizeSave(
      {
        ...base,
        race: { '0': { best: 80.5, m: 2, d: 3, n: 2 }, '1': { best: 90, m: 1 }, '2': { best: 70, m: 9, d: -4, n: 'x' } }
      },
      cat
    )!;
    expect(s.race['0']).toEqual({ best: 80.5, m: 2, d: 3, n: 2 });
    expect(s.race['1']).toEqual({ best: 90, m: 1 });
    expect(s.race['2']).toEqual({ best: 70, m: 3 });
  });

  it('keeps the place in the mission chain (v47)', () => {
    expect(sanitizeSave({ ...base, ms: { i: 2, c: 0 } }, cat)!.ms).toEqual({ i: 2, c: 0 });
    expect(sanitizeSave({ ...base, ms: { i: 0, c: 9 } }, cat)!.ms).toEqual({ i: 0, c: 1 });
    expect(sanitizeSave({ ...base, ms: { i: 'x' } }, cat)!.ms).toEqual({ i: 0, c: 0 });
    expect(sanitizeSave(base, cat)!.ms).toBeUndefined();
  });

  it('gives a starter car when none is known', () => {
    expect(sanitizeSave({ ...base, cars: [], car: '' }, cat)!.cars).toEqual(['arc']);
  });

  it('only lets you live in a home you own or rent', () => {
    expect(sanitizeSave({ ...base, home: 'tower' }, cat)!.home).toBe('hostel');
    expect(sanitizeSave({ ...base, home: 'tower', homes: ['tower'] }, cat)!.home).toBe('tower');
    expect(sanitizeSave({ ...base, home: 'loft', rentH: 'loft' }, cat)!.home).toBe('loft');
  });

  it('strips markup from the name', () => {
    expect(sanitizeSave({ ...base, name: '<b>Bob</b>' }, cat)!.name).toBe('bBob/b');
    expect(sanitizeSave({ ...base, name: '   ' }, cat)!.name).toBe('You');
  });

  it('keeps the volume and screen settings (format 16)', () => {
    const s = sanitizeSave({ ...base, vol: 0.437, res: 2, fps: 1, buzz: 0, bri: 9 }, cat)!;
    expect(s.vol).toBe(0.45);
    expect(s.res).toBe(2);
    expect(s.fps).toBe(1);
    expect(s.buzz).toBe(0);
    expect(s.bri).toBeUndefined();
  });

  it('cleans the offence log and car damage', () => {
    const s = sanitizeSave(
      {
        ...base,
        log: [{ n: 'Speeding', f: 60.4, p: 2, by: 'drone', at: '10:30:00' }, 'junk'],
        dent: { arc: { d: [[1, 2, 3, 4, 5, 6, 7], [99, 0, 0, 0, 0, 0, 0], [1]], h: 7, t: 1 }, 'BAD KEY': { d: [] } }
      },
      cat
    )!;
    expect(s.log).toEqual([{ n: 'Speeding', f: 60, p: 2, by: 'report', at: '10:30' }]);
    expect(s.dent).toEqual({ arc: { d: [[1, 2, 3, 4, 5, 6, 7]], h: 2, t: 1, bf: 0, br: 0, syn: 0 } });
  });
});

describe('save codes', () => {
  it('round-trips through a code, including non-ASCII names', () => {
    const code = saveCode(envelope({ ...base, name: 'আয়াসির' }, [1, 3]));
    expect(code.startsWith('SC1.')).toBe(true);
    const r = parseSave(code, cat);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.stats.name).toBe('আয়াসির');
      expect(r.passport).toEqual([1, 3]);
    }
  });

  it('reads a plain JSON export from older versions (format 15)', () => {
    const r = parseSave(
      JSON.stringify({ app: 'stacks-city', v: 15, at: 1, stats: base, passport: [0, 9, 2.5, 2] }),
      cat
    );
    expect(r.ok && r.passport).toEqual([0, 2]);
  });

  it('refuses broken or foreign input without throwing', () => {
    for (const t of ['', 'SC1.%%%', '{', JSON.stringify({ app: 'other', stats: base }), 'SC1.' + btoa('\xff\xfe')])
      expect(parseSave(t, cat).ok).toBe(false);
  });
});

describe('sanitizePassport', () => {
  it('keeps hub numbers 0 to 7 once each', () => {
    expect(sanitizePassport([7, 7, 8, -1, '2', 3])).toEqual([7, 3]);
    expect(sanitizePassport('x')).toEqual([]);
  });
});
