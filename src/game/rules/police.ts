/**
 * Police rules that sit around a chase (step 2 of the v44 audit).
 *
 * Respray: at Northline Motors, while the police are chasing you but cannot see you, a
 * respray in a new colour ends the chase. It costs more the hotter the chase.
 *
 * Impound: when the police catch you, your car is held at City Police HQ until you pay
 * the impound fee there. You can still drive another car you own.
 *
 * Unpaid fines: fines owed for a full day of play time put you on the police's list.
 * The next officer who sees you starts a chase. Paying everything at City Police HQ
 * takes you off the list.
 */
import { DAY_MINUTES, owes, type LifeStats } from './life';

export const IMPOUND_FEE = 200;
export const RESPRAY_BASE = 200;
/** Play minutes of owing before the police act on it. */
export const WARRANT_AFTER = DAY_MINUTES;
/** Play minutes after a chase ends before officers start a new one over unpaid fines. */
export const WARRANT_GRACE = 120;

export interface PoliceStats extends LifeStats {
  /** Play minute when the current unpaid fines began (or when the police last caught you over them). */
  debtAt?: number;
  /** Vehicle id held at City Police HQ, or null. */
  imp?: string | null;
  /** Play minute before which officers leave unpaid fines alone. */
  warnAt?: number;
}

export const resprayCost = (heat: number): number => RESPRAY_BASE * Math.max(1, Math.min(3, Math.floor(heat) || 0));

export type ResprayCheck = 'none' | 'walk' | 'far' | 'seen' | 'cash' | 'ok';

/** Whether a respray can end the chase now. */
export function canRespray(o: {
  chased: boolean;
  seen: boolean;
  inCar: boolean;
  dist: number;
  cr: number;
  heat: number;
}): ResprayCheck {
  if (!o.chased) return 'none';
  if (!o.inCar) return 'walk';
  if (!(o.dist <= 12)) return 'far';
  if (o.seen) return 'seen';
  if (o.cr < resprayCost(o.heat)) return 'cash';
  return 'ok';
}

/** A colour from the list that is not the current one (`pick` is a number from 0 to 1). */
export function newPaint(current: string, list: readonly string[], pick: number): string {
  const rest = list.filter(c => c.toLowerCase() !== String(current).toLowerCase());
  if (!rest.length) return current;
  const i = Math.min(rest.length - 1, Math.max(0, Math.floor((pick || 0) * rest.length)));
  return rest[i] as string;
}

/** Keeps the start of the current debt up to date. Returns true when it changed. */
export function trackDebt(s: PoliceStats, now: number): boolean {
  if (owes(s)) {
    if (typeof s.debtAt === 'number' && Number.isFinite(s.debtAt)) return false;
    s.debtAt = now;
    return true;
  }
  if (!('debtAt' in s)) return false;
  delete s.debtAt;
  return true;
}

/** Play minutes until the police act on unpaid fines (0 once they do, or when nothing is owed). */
export function warrantIn(s: PoliceStats, now: number): number {
  if (!owes(s) || typeof s.debtAt !== 'number') return 0;
  return Math.max(0, Math.ceil(s.debtAt + WARRANT_AFTER - now));
}

/** Whether officers who see you now start a chase over unpaid fines. */
export function warrant(s: PoliceStats, now: number): boolean {
  if (!owes(s) || typeof s.debtAt !== 'number') return false;
  if (now - s.debtAt < WARRANT_AFTER) return false;
  return !((s.warnAt || 0) > now);
}

/** Holds a car at City Police HQ. */
export function holdCar(s: PoliceStats, car: string): void {
  s.imp = car;
}

export const impounded = (s: PoliceStats, car: string): boolean => !!s.imp && s.imp === car;

/** Pays the impound fee in credits (never added to what you owe). */
export function payImpound(s: PoliceStats): 'none' | 'cash' | 'ok' {
  if (!s.imp) return 'none';
  if (!(s.cr >= IMPOUND_FEE)) return 'cash';
  s.cr -= IMPOUND_FEE;
  s.imp = null;
  return 'ok';
}
