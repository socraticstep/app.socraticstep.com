import { describe, expect, it } from 'vitest';
import {
  advancePlay,
  chargeFine,
  daysDue,
  minutesUntil,
  owes,
  payDebt,
  playMinute,
  settleNegative,
  timeLeft,
  type LifeStats
} from '../../src/game/rules/life';

describe('play time', () => {
  it('starts an older save where its day and clock left off', () => {
    const s: LifeStats = { cr: 0, day: 2 };
    expect(playMinute(s, 10.5)).toBe(2 * 1440 + 630);
    expect(daysDue(s)).toBe(0);
  });
  it('keeps its own count when the clock is changed', () => {
    const s: LifeStats = { cr: 0, day: 0, pm: 600 };
    expect(playMinute(s, 23)).toBe(600);
    expect(playMinute(s, 1)).toBe(600);
  });
  it('only moves forward', () => {
    const s: LifeStats = { cr: 0, pm: 100 };
    advancePlay(s, -50, 0);
    advancePlay(s, Number.NaN, 0);
    expect(s.pm).toBe(100);
    advancePlay(s, 30, 0);
    expect(s.pm).toBe(130);
  });
  it('starts a new day every 1440 play minutes', () => {
    const s: LifeStats = { cr: 0, day: 0, pm: 1439 };
    expect(daysDue(s)).toBe(0);
    advancePlay(s, 2, 0);
    expect(daysDue(s)).toBe(1);
    s.day = 1;
    expect(daysDue(s)).toBe(0);
  });
  it('counts minutes to the next 07:00', () => {
    expect(minutesUntil(23, 7)).toBe(480);
    expect(minutesUntil(6.5, 7)).toBe(30);
    expect(minutesUntil(7, 7)).toBe(0);
    expect(minutesUntil(8, 7)).toBe(1380);
  });
  it('says how long is left', () => {
    expect(timeLeft(400, 100)).toBe('5 h');
    expect(timeLeft(395, 100)).toBe('4 h 55 min');
    expect(timeLeft(135, 100)).toBe('35 min');
    expect(timeLeft(100, 100)).toBe('');
  });
});

describe('unpaid fines', () => {
  it('takes what you have and owes the rest', () => {
    const s: LifeStats = { cr: 100 };
    expect(chargeFine(s, 250)).toEqual({ paid: 100, owed: 150 });
    expect(s).toMatchObject({ cr: 0, debt: 150 });
    expect(owes(s)).toBe(true);
  });
  it('pays in full when you can', () => {
    const s: LifeStats = { cr: 500 };
    expect(chargeFine(s, 60)).toEqual({ paid: 60, owed: 0 });
    expect(s.cr).toBe(440);
    expect(owes(s)).toBe(false);
  });
  it('pays what it can at HQ', () => {
    const s: LifeStats = { cr: 40, debt: 100 };
    expect(payDebt(s)).toBe(40);
    expect(s).toMatchObject({ cr: 0, debt: 60 });
    s.cr = 500;
    expect(payDebt(s)).toBe(60);
    expect(s).toMatchObject({ cr: 440, debt: 0 });
  });
  it('turns credits below zero from older saves into what is owed', () => {
    const s: LifeStats = { cr: -320, debt: 10 };
    settleNegative(s);
    expect(s).toMatchObject({ cr: 0, debt: 330 });
  });
});
