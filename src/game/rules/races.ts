/**
 * Street races (step 3 of the v44 audit).
 *
 * Rivals: three drivers race you on the same course. Each drives at a pace set from the
 * course's medal times, slower through turns, and yields when a car sits right in front.
 * Their pace varies a little from race to race, so a gold-medal time usually wins.
 *
 * Pay: every finish pays by place, less for the same race again on the same game day, so
 * a race cannot be repeated for easy credits. A new medal still pays its one-off prize.
 */

export interface Pt {
  x: number;
  z: number;
}

export interface Course {
  P: Pt[];
  /** Distance along the course at each point. */
  d: number[];
  /** Time at each point. */
  t: number[];
  L: number;
  T: number;
}

/** Credits by place: first, second, third, fourth. */
export const PLACE_PAY = [120, 70, 40, 0] as const;
/** Share of the place pay for the first, second, third and later finishes of a race in one game day. */
export const REPEAT = [1, 0.6, 0.35, 0.2] as const;
export const RIVALS = 3;

const turnAt = (P: Pt[], i: number): number => {
  if (i <= 0 || i >= P.length - 1) return 0;
  const a = P[i - 1] as Pt;
  const b = P[i] as Pt;
  const c = P[i + 1] as Pt;
  const u = Math.atan2(b.z - a.z, b.x - a.x);
  const v = Math.atan2(c.z - b.z, c.x - b.x);
  return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)));
};

/**
 * A course driven in `total` seconds: each stretch takes time in proportion to its length,
 * and stretches next to a turn are driven slower (down to about half speed at a right angle).
 */
export function makeCourse(P: Pt[], total: number): Course {
  const d = [0];
  const w = [0];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1] as Pt;
    const b = P[i] as Pt;
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    d.push((d[i - 1] as number) + len);
    const turn = Math.max(turnAt(P, i - 1), turnAt(P, i));
    w.push(len * (1 + 0.65 * Math.min(Math.PI / 2, turn)));
  }
  const W = w.reduce((s, x) => s + x, 0) || 1;
  const T = Math.max(1, total);
  const t = [0];
  for (let i = 1; i < P.length; i++) t.push((t[i - 1] as number) + ((w[i] as number) / W) * T);
  return { P, d, t, L: d[d.length - 1] as number, T };
}

/** Where a car on the course is after `time` seconds of driving: position and distance along it. */
export function posAt(c: Course, time: number): { x: number; z: number; s: number; done: boolean } {
  const n = c.P.length;
  if (n === 1 || !(time > 0)) {
    const p = c.P[0] as Pt;
    return { x: p.x, z: p.z, s: 0, done: n === 1 };
  }
  if (time >= c.T) {
    const p = c.P[n - 1] as Pt;
    return { x: p.x, z: p.z, s: c.L, done: true };
  }
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if ((c.t[m] as number) <= time) lo = m;
    else hi = m;
  }
  const t0 = c.t[lo] as number;
  const t1 = c.t[hi] as number;
  const f = t1 > t0 ? (time - t0) / (t1 - t0) : 0;
  const a = c.P[lo] as Pt;
  const b = c.P[hi] as Pt;
  const d0 = c.d[lo] as number;
  const d1 = c.d[hi] as number;
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, s: d0 + (d1 - d0) * f, done: false };
}

/**
 * Finishing times for the three rivals, fastest first, from the medal times [bronze, silver, gold].
 * `pick` returns numbers from 0 to 1 and spreads each time by up to 4 percent either way.
 */
export function rivalTimes(par: readonly number[], pick: () => number): number[] {
  const [bronze = 0, silver = 0, gold = 0] = par;
  const base = [gold * 1.03, silver * 0.98, (silver + bronze) / 2];
  return base.map(b => b * (0.96 + 0.08 * Math.min(1, Math.max(0, pick() || 0)))).sort((p, q) => p - q);
}

/** Finishes of a race already counted today (the count starts again each game day). */
export function runsToday(rec: { d?: number; n?: number } | undefined, day: number): number {
  return rec && rec.d === day ? Math.max(0, rec.n || 0) : 0;
}

/** What a finish pays: by place (less for repeats today) plus the one-off prize for a new medal. */
export function racePay(o: {
  place: number;
  medal: number;
  oldMedal: number;
  medalPay: readonly number[];
  runs: number;
  live?: number;
}): { place: number; medal: number; total: number } {
  const k = Math.max(1, Math.min(PLACE_PAY.length, Math.floor(o.place) || 1));
  const share = REPEAT[Math.min(REPEAT.length - 1, Math.max(0, Math.floor(o.runs) || 0))] as number;
  const live = Number.isFinite(o.live) ? Math.max(0, o.live as number) : 1;
  const place = Math.round((PLACE_PAY[k - 1] as number) * share * live);
  const medal = o.medal > o.oldMedal && o.medal >= 1 ? Math.round((o.medalPay[o.medal - 1] || 0) * live) : 0;
  return { place, medal, total: place + medal };
}

export const ordinal = (n: number): string => (['1st', '2nd', '3rd'][n - 1] as string | undefined) ?? `${n}th`;
