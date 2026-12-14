/**
 * Taxi and bus work, and the mission chain (step 4 of the v44 audit).
 *
 * Taxi: a shift is a run of fares. Each fare is metered like a real cab: a fixed flag fall plus
 * a rate per metre. The passenger expects the trip to take about as long as a calm drive, and
 * tips for an on-time ride with no knocks.
 *
 * Bus: a shift is the next few stops of one line, in order. Each stop pays, more when you reach
 * it within the timetable's allowance, and a full shift pays a bonus, larger for a clean,
 * punctual shift.
 *
 * Missions: a short chain that walks a new player through the city's work, one at a time.
 */

export const TAXI = {
  /** Credits when the meter starts. */
  flag: 18,
  /** Credits per metre of the straight-line trip. */
  perM: 0.045,
  /** Metres per second a calm driver averages across town. */
  calm: 9,
  /** Seconds added to every trip for lights and junctions. */
  grace: 20,
  /** Nearest and farthest pickup, in metres. */
  pick: [60, 320] as const,
  /** Shortest and longest trip, in metres. */
  trip: [220, 900] as const
} as const;

export const BUS = {
  /** Stops in one shift. */
  stops: 6,
  /** Credits for a stop reached on time, and late. */
  onTime: 25,
  late: 15,
  /** Metres per second the timetable expects between stops, and seconds for each stop's lights. */
  pace: 8,
  grace: 15,
  /** Bonus for a full shift, and the extra for a shift with every stop on time and no knocks. */
  bonus: 60,
  clean: 100,
  /** Knocks after which a shift loses its bonus. */
  maxHits: 3
} as const;

/** Seconds the passenger expects a trip of this length to take. */
export const taxiLimit = (distM: number): number => Math.round(Math.max(0, distM) / TAXI.calm + TAXI.grace);

export interface TaxiPay {
  fare: number;
  tip: number;
  total: number;
  /** Arrived within the expected time. */
  onTime: boolean;
  /** On time with no knocks: the passenger gave the full tip. */
  clean: boolean;
}

/**
 * What one fare pays.
 * @param distM straight-line length of the trip
 * @param secs seconds from pickup to drop-off
 * @param hits knocks during the trip
 * @param live the live tuning multiplier for job pay
 * @param mult the vehicle and character bonus
 */
export function taxiPay(distM: number, secs: number, hits: number, live = 1, mult = 1): TaxiPay {
  const fare = Math.round(TAXI.flag + Math.max(0, distM) * TAXI.perM);
  const lim = taxiLimit(distM);
  const onTime = secs <= lim;
  const pct = hits > 0 ? 0 : onTime ? 0.2 : secs <= lim * 1.5 ? 0.1 : 0;
  const tip = Math.round(fare * pct);
  const k = Math.max(0, live) * Math.max(0, mult);
  return { fare, tip, total: Math.round((fare + tip) * k), onTime, clean: onTime && hits === 0 };
}

/** Seconds the timetable allows between two stops this far apart. */
export const legLimit = (distM: number): number => Math.round(Math.max(0, distM) / BUS.pace + BUS.grace);

/** What one stop pays. */
export const busStopPay = (onTime: boolean, live = 1): number =>
  Math.round((onTime ? BUS.onTime : BUS.late) * Math.max(0, live));

/** The bonus at the end of a shift: nothing for a short shift or too many knocks. */
export function busBonus(stops: number, onTime: number, hits: number, live = 1): number {
  if (stops < BUS.stops || hits >= BUS.maxHits) return 0;
  const b = BUS.bonus + (onTime >= stops && hits === 0 ? BUS.clean : 0);
  return Math.round(b * Math.max(0, live));
}

/** The stops of a shift: the next `n` stops of a line, starting at stop `from`, wrapping round the loop. */
export function shiftStops(count: number, from: number, n: number = BUS.stops): number[] {
  if (count <= 0) return [];
  const out: number[] = [];
  for (let i = 0; i < Math.min(n, count); i++) out.push((((from + i) % count) + count) % count);
  return out;
}

/** Events that move a mission on. */
export type WorkEvent = 'taxi' | 'taxi_clean' | 'bus_shift' | 'bus_clean' | 'race_top2' | 'kit';

export interface Mission {
  id: string;
  /** Title. */
  n: string;
  /** What to do. */
  t: string;
  ev: WorkEvent;
  need: number;
  /** Credits when done. */
  r: number;
}

export const MISSIONS: readonly Mission[] = [
  { id: 'fares', n: 'First fares', t: 'Drive 2 taxi fares (Jobs, Taxi shift)', ev: 'taxi', need: 2, r: 150 },
  { id: 'smooth', n: 'Smooth ride', t: 'Finish a taxi fare on time with no knocks', ev: 'taxi_clean', need: 1, r: 150 },
  { id: 'line', n: 'Learn the line', t: 'Finish a bus shift (Jobs, Bus shift)', ev: 'bus_shift', need: 1, r: 200 },
  { id: 'kits', n: 'Courier round', t: 'Deliver 3 course kits to their hubs', ev: 'kit', need: 3, r: 200 },
  { id: 'podium', n: 'Podium', t: 'Finish a street race in first or second place', ev: 'race_top2', need: 1, r: 250 },
  {
    id: 'rush',
    n: 'Rush hour',
    t: 'Finish a bus shift with every stop on time and no knocks',
    ev: 'bus_clean',
    need: 1,
    r: 400
  }
];

export interface MissionState {
  /** Index of the current mission; MISSIONS.length when all are done. */
  i: number;
  /** Progress on it. */
  c: number;
}

/** A clean mission state from any saved value. */
export function cleanMissions(raw: unknown): MissionState {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : 0);
  const i = Math.max(0, Math.min(MISSIONS.length, num(o.i)));
  const m = MISSIONS[i];
  const c = m ? Math.max(0, Math.min(m.need - 1, num(o.c))) : 0;
  return { i, c };
}

/** The current mission, or null when the chain is done. */
export const currentMission = (st: MissionState): Mission | null => MISSIONS[st.i] ?? null;

/** Moves the chain on for one event. Returns the new state and the mission it finished, if any. */
export function missionEvent(st: MissionState, ev: WorkEvent): { st: MissionState; done: Mission | null } {
  const s = cleanMissions(st);
  const m = MISSIONS[s.i];
  if (!m || m.ev !== ev) return { st: s, done: null };
  if (s.c + 1 < m.need) return { st: { i: s.i, c: s.c + 1 }, done: null };
  return { st: { i: s.i + 1, c: 0 }, done: m };
}

/** Moves the chain on for one action that raised several events (a clean fare is also a fare). One action finishes one mission at most. */
export function missionEvents(st: MissionState, evs: readonly WorkEvent[]): { st: MissionState; done: Mission | null } {
  let s = cleanMissions(st);
  for (const ev of evs) {
    const r = missionEvent(s, ev);
    s = r.st;
    if (r.done) return r;
  }
  return { st: s, done: null };
}
