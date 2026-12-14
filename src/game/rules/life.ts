/**
 * Rules of daily life that must not depend on the clock you see.
 *
 * Play time: a count of game minutes that only moves forward as you play, sleep or study.
 * Rent, suspensions, the wanted timer and penalty points all run on it, so jumping the
 * time of day (T key, Time of day in the dock, a city event) only changes the light.
 *
 * Unpaid fines: a fine takes the credits you have, and the rest is owed. You pay what you
 * owe at City Police HQ, and you cannot buy or rent until you have.
 */

export const DAY_MINUTES = 1440;

export interface LifeStats {
  /** Play time in game minutes. Missing on saves from v43 and before. */
  pm?: number;
  /** Days that have started (rent has been charged for each). */
  day?: number;
  /** Credits in hand. Never below zero from v44. */
  cr: number;
  /** Credits owed in unpaid fines. */
  debt?: number;
}

/**
 * Current play time. A save from before v44 counted time as day × 1440 + clock minutes,
 * and its suspension and wanted times were stored in those units, so it starts from there.
 */
export function playMinute(s: LifeStats, clockHour: number): number {
  if (typeof s.pm !== 'number' || !Number.isFinite(s.pm) || s.pm < 0) {
    s.pm = (s.day || 0) * DAY_MINUTES + Math.max(0, Math.min(24, clockHour || 0)) * 60;
  }
  return s.pm;
}

/** Moves play time forward. Negative or broken amounts are ignored. */
export function advancePlay(s: LifeStats, minutes: number, clockHour: number): number {
  const now = playMinute(s, clockHour);
  if (Number.isFinite(minutes) && minutes > 0) s.pm = now + minutes;
  return s.pm as number;
}

/** Days that have begun in play time but have not been started yet (each one charges rent). */
export function daysDue(s: LifeStats): number {
  const pm = s.pm || 0;
  return Math.max(0, Math.floor(pm / DAY_MINUTES) - (s.day || 0));
}

/** Game minutes from the clock hour `from` until the next `to` o'clock (0 when they are the same). */
export function minutesUntil(from: number, to: number): number {
  return Math.round(((((to - from) % 24) + 24) % 24) * 60);
}

/** Game minutes left until a play-time moment, as "4 h 20 min", "35 min" or "" when it has passed. */
export function timeLeft(untilMinute: number, now: number): string {
  const m = Math.ceil(untilMinute - now);
  if (!(m > 0)) return '';
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? (r ? `${h} h ${r} min` : `${h} h`) : `${r} min`;
}

/**
 * Charges a fine: takes what you have, and the rest is owed.
 * Returns the credits taken now and the credits added to what you owe.
 */
export function chargeFine(s: LifeStats, amount: number): { paid: number; owed: number } {
  const f = Math.max(0, Math.round(amount) || 0);
  const have = Math.max(0, s.cr || 0);
  const paid = Math.min(have, f);
  const owed = f - paid;
  s.cr = have - paid;
  if (owed) s.debt = (s.debt || 0) + owed;
  return { paid, owed };
}

/** Pays what you can of what you owe. Returns the credits paid. */
export function payDebt(s: LifeStats): number {
  const owe = Math.max(0, s.debt || 0);
  const paid = Math.min(owe, Math.max(0, s.cr || 0));
  s.cr -= paid;
  s.debt = owe - paid;
  return paid;
}

/** Moves credits below zero (saves from v43 and before) into what you owe. */
export function settleNegative(s: LifeStats): void {
  if (s.cr < 0) {
    s.debt = (s.debt || 0) + Math.round(-s.cr);
    s.cr = 0;
  }
}

/** Whether you still owe fines. */
export const owes = (s: LifeStats): boolean => (s.debt || 0) > 0;
