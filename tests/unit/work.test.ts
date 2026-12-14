import { describe, expect, it } from 'vitest';
import {
  BUS,
  MISSIONS,
  busBonus,
  busStopPay,
  cleanMissions,
  currentMission,
  legLimit,
  missionEvent,
  missionEvents,
  shiftStops,
  taxiLimit,
  taxiPay
} from '../../src/game/rules/work';

describe('taxi fares', () => {
  it('meters a flag fall plus a rate per metre', () => {
    const p = taxiPay(400, 30, 0);
    expect(p.fare).toBe(36);
    expect(p.tip).toBe(7);
    expect(p.total).toBe(43);
    expect(p.clean).toBe(true);
  });
  it('tips less when late and nothing after a knock', () => {
    const lim = taxiLimit(400);
    expect(lim).toBe(64);
    expect(taxiPay(400, lim + 10, 0).tip).toBe(4);
    expect(taxiPay(400, lim * 2, 0).tip).toBe(0);
    const hit = taxiPay(400, 10, 1);
    expect(hit.tip).toBe(0);
    expect(hit.onTime).toBe(true);
    expect(hit.clean).toBe(false);
  });
  it('applies live tuning and the vehicle bonus to the whole fare', () => {
    expect(taxiPay(400, 30, 0, 1, 1.3).total).toBe(56);
    expect(taxiPay(400, 30, 0, 0, 1).total).toBe(0);
  });
});

describe('bus shifts', () => {
  it('pays each stop, more when on time', () => {
    expect(busStopPay(true)).toBe(BUS.onTime);
    expect(busStopPay(false)).toBe(BUS.late);
    expect(legLimit(160)).toBe(35);
  });
  it('pays the bonus only for a full shift, more when clean', () => {
    expect(busBonus(5, 5, 0)).toBe(0);
    expect(busBonus(6, 6, 0)).toBe(BUS.bonus + BUS.clean);
    expect(busBonus(6, 5, 0)).toBe(BUS.bonus);
    expect(busBonus(6, 6, 1)).toBe(BUS.bonus);
    expect(busBonus(6, 6, 3)).toBe(0);
  });
  it('wraps the stops round the loop', () => {
    expect(shiftStops(9, 7)).toEqual([7, 8, 0, 1, 2, 3]);
    expect(shiftStops(4, 0)).toEqual([0, 1, 2, 3]);
    expect(shiftStops(0, 0)).toEqual([]);
  });
});

describe('missions', () => {
  it('cleans any saved value', () => {
    expect(cleanMissions(null)).toEqual({ i: 0, c: 0 });
    expect(cleanMissions({ i: 99, c: 5 })).toEqual({ i: MISSIONS.length, c: 0 });
    expect(cleanMissions({ i: 0, c: 40 })).toEqual({ i: 0, c: 1 });
  });
  it('moves on only for the current mission', () => {
    let s = { i: 0, c: 0 };
    expect(missionEvent(s, 'bus_shift').st).toEqual(s);
    s = missionEvent(s, 'taxi').st;
    expect(s).toEqual({ i: 0, c: 1 });
    const r = missionEvent(s, 'taxi');
    expect(r.done?.id).toBe('fares');
    expect(currentMission(r.st)?.id).toBe('smooth');
  });
  it('finishes one mission per action at most', () => {
    const r = missionEvents({ i: 0, c: 1 }, ['taxi', 'taxi_clean']);
    expect(r.done?.id).toBe('fares');
    expect(r.st).toEqual({ i: 1, c: 0 });
  });
  it('ends the chain', () => {
    const last = MISSIONS.length - 1;
    const r = missionEvent({ i: last, c: 0 }, MISSIONS[last]!.ev);
    expect(r.st.i).toBe(MISSIONS.length);
    expect(currentMission(r.st)).toBeNull();
    expect(missionEvent(r.st, 'taxi').done).toBeNull();
  });
});
