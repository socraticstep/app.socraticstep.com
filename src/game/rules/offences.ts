import { chargeFine } from './life';

/**
 * Traffic offences: the fine table and the pure rules for fines, penalty points and suspension.
 * The engine calls these and handles the side effects (sound, events, leaving the car).
 */

export type OffenceKind = 'speed' | 'red' | 'ped' | 'crash' | 'pave' | 'susp';

export interface OffenceRule {
  /** Name shown on the ticket. */
  n: string;
  /** Base fine in credits. */
  f: number;
  /** Penalty points. */
  p: number;
}

export const FINES: Readonly<Record<OffenceKind, OffenceRule>> = {
  speed: { n: 'Speeding', f: 60, p: 2 },
  red: { n: 'Running a red light', f: 150, p: 3 },
  ped: { n: 'Hitting a pedestrian', f: 250, p: 4 },
  crash: { n: 'Crashing into another car', f: 120, p: 2 },
  pave: { n: 'Driving on the pavement', f: 90, p: 2 },
  susp: { n: 'Driving while suspended', f: 250, p: 0 }
};

/** Points at which the licence is suspended. */
export const SUSPEND_AT = 12;
/** Game minutes a suspension lasts. */
export const SUSPEND_MINUTES = 360;
/** Real seconds before the same offence can be fined again. */
export const REPEAT_SECONDS = 10;
/** Entries kept in the fine log. */
export const LOG_SIZE = 12;

export interface FineContext {
  /** Character perk; teachers pay 25% less. */
  perk?: string;
  /** Whether the current car is a tough one; crash fines are halved. */
  tough?: boolean;
  /** Live tuning multiplier from the staff portal. */
  live?: number;
}

/** Credits charged for an offence, before any police pull over. */
export function fineAmount(kind: OffenceKind, extra: number, ctx: FineContext = {}): number {
  const rule = FINES[kind];
  let f = Math.round((rule.f + (extra || 0)) * (ctx.perk === 'teacher' ? 0.75 : 1) * (ctx.live ?? 1));
  if (kind === 'crash' && ctx.tough) f = Math.round(f / 2);
  return f;
}

/** Whether a new offence of this kind may be fined now. Race offences are ignored during a race. */
export function mayFine(kind: OffenceKind, last: Record<string, number>, nowSec: number, racing: boolean): boolean {
  if (racing && (kind === 'speed' || kind === 'red' || kind === 'pave')) return false;
  return nowSec - (last[kind] ?? -99) >= REPEAT_SECONDS;
}

export interface FineStats {
  cr: number;
  /** Credits owed in unpaid fines (v44). */
  debt?: number;
  pts?: number;
  lastOff?: number;
  fines?: number;
  susp?: number;
  log?: { n: string; f: number; p: number; by?: string; at: string }[];
}

export interface Ticket {
  n: string;
  f: number;
  p: number;
  by?: string;
  /** Clock time the suspension ends, when this fine caused one. */
  susp?: number;
  /** Part of the fine that could not be paid and is now owed. */
  owed?: number;
}

/**
 * Records a fine on the save: takes the credits you have (the rest is owed), adds points, logs it and
 * suspends the licence at 12 points. Returns the ticket; `susp` is set (in play minutes) when the licence
 * was suspended, and `owed` when part of the fine could not be paid.
 */
export function recordFine(stats: FineStats, t: Ticket, gameMinute: number, clock: string): Ticket {
  const { owed } = chargeFine(stats, t.f);
  stats.pts = (stats.pts || 0) + t.p;
  stats.lastOff = gameMinute;
  stats.fines = (stats.fines || 0) + t.f;
  (stats.log = stats.log || []).unshift({ n: t.n, f: t.f, p: t.p, by: t.by, at: clock });
  if (stats.log.length > LOG_SIZE) stats.log.length = LOG_SIZE;
  const out: Ticket = { n: t.n, f: t.f, p: t.p, by: t.by };
  if (owed) out.owed = owed;
  if (stats.pts >= SUSPEND_AT) {
    stats.pts = 0;
    stats.susp = gameMinute + SUSPEND_MINUTES;
    out.susp = stats.susp;
  }
  return out;
}

/** One point comes off every 3 game hours without an offence. Returns true when a point came off. */
export function decayPoints(stats: FineStats, gameMinute: number): boolean {
  if (!(stats.pts && stats.pts > 0) || gameMinute - (stats.lastOff || 0) <= 180) return false;
  stats.pts--;
  stats.lastOff = gameMinute;
  return true;
}
