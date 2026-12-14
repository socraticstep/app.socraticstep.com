import { describe, expect, it } from 'vitest';
import {
  IMPOUND_FEE,
  WARRANT_AFTER,
  WARRANT_GRACE,
  canRespray,
  holdCar,
  impounded,
  newPaint,
  payImpound,
  resprayCost,
  trackDebt,
  warrant,
  warrantIn,
  type PoliceStats
} from '../../src/game/rules/police';

const base = { chased: true, seen: false, inCar: true, dist: 5, cr: 1000, heat: 1 };

describe('respray', () => {
  it('costs more the hotter the chase', () => {
    expect(resprayCost(0)).toBe(200);
    expect(resprayCost(1)).toBe(200);
    expect(resprayCost(2)).toBe(400);
    expect(resprayCost(3)).toBe(600);
    expect(resprayCost(9)).toBe(600);
  });
  it('only works out of sight, in your car, at the garage', () => {
    expect(canRespray(base)).toBe('ok');
    expect(canRespray({ ...base, chased: false })).toBe('none');
    expect(canRespray({ ...base, inCar: false })).toBe('walk');
    expect(canRespray({ ...base, dist: 40 })).toBe('far');
    expect(canRespray({ ...base, dist: Number.NaN })).toBe('far');
    expect(canRespray({ ...base, seen: true })).toBe('seen');
    expect(canRespray({ ...base, heat: 3, cr: 599 })).toBe('cash');
  });
  it('always picks a new colour', () => {
    const list = ['#aa0000', '#00aa00', '#0000aa'];
    for (const p of [0, 0.3, 0.6, 0.99, 1]) expect(newPaint('#AA0000', list, p)).not.toBe('#aa0000');
    expect(newPaint('#aa0000', ['#aa0000'], 0.5)).toBe('#aa0000');
  });
});

describe('impound', () => {
  it('holds the car until the fee is paid', () => {
    const s: PoliceStats = { cr: 150 };
    holdCar(s, 'pip');
    expect(impounded(s, 'pip')).toBe(true);
    expect(impounded(s, 'volt')).toBe(false);
    expect(payImpound(s)).toBe('cash');
    expect(s.cr).toBe(150);
    s.cr = 500;
    expect(payImpound(s)).toBe('ok');
    expect(s.cr).toBe(500 - IMPOUND_FEE);
    expect(impounded(s, 'pip')).toBe(false);
    expect(payImpound(s)).toBe('none');
  });
});

describe('unpaid fines', () => {
  it('start a warrant after a day of play time', () => {
    const s: PoliceStats = { cr: 0, debt: 300 };
    expect(trackDebt(s, 1000)).toBe(true);
    expect(trackDebt(s, 1500)).toBe(false);
    expect(s.debtAt).toBe(1000);
    expect(warrant(s, 1000 + WARRANT_AFTER - 1)).toBe(false);
    expect(warrantIn(s, 1000 + WARRANT_AFTER - 60)).toBe(60);
    expect(warrant(s, 1000 + WARRANT_AFTER)).toBe(true);
  });
  it('wait a while after a chase ends', () => {
    const s: PoliceStats = { cr: 0, debt: 300, debtAt: 0 };
    s.warnAt = 2000 + WARRANT_GRACE;
    expect(warrant(s, 2000)).toBe(false);
    expect(warrant(s, 2000 + WARRANT_GRACE)).toBe(true);
  });
  it('end once everything is paid', () => {
    const s: PoliceStats = { cr: 0, debt: 0, debtAt: 0 };
    expect(trackDebt(s, 5000)).toBe(true);
    expect(s.debtAt).toBeUndefined();
    expect(warrant(s, 9999)).toBe(false);
    expect(warrantIn(s, 9999)).toBe(0);
  });
});
