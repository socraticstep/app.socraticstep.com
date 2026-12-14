/* The save file: what a game slot holds, how an untrusted copy is cleaned, and the
   export code players copy between devices.

   Saves come from three places the game does not control: this browser's storage,
   the cloud copy, and codes players paste in. Every one goes through sanitizeSave,
   which keeps only known fields, clamps every number and drops ids the game does not
   know, so a broken or hostile save can never break the game.

   Format history (see docs/saves.md):
   15  v15 to v38 exports.
   16  v39: keeps the volume and the v38 Screen settings (sharpness, frame rate, crash buzz),
       which earlier versions dropped when a save went through the cloud or an export code. */

import { cleanMissions, type MissionState } from '../rules/work';

export const SAVE_FORMAT = 16;
export const SAVE_APP = 'stacks-city';
export const CODE_PREFIX = 'SC1.';

/** Ids the game knows, used to drop anything else from a save. */
export interface SaveCatalog {
  vehicles: readonly string[];
  homes: readonly string[];
  characters: readonly string[];
  avatars: readonly string[];
  goals: readonly string[];
}

export interface Offence {
  n: string;
  f: number;
  p: number;
  by: 'camera' | 'police' | 'report';
  at: string;
}

export interface Dent {
  d: number[][];
  h: number;
  t: 0 | 1;
  bf: 0 | 1;
  br: 0 | 1;
  syn: 0 | 1;
}

/** Small whole-number settings and how many choices each has. */
export const SETTING_RANGES = {
  camd: 3,
  camh: 3,
  fov: 3,
  shk: 2,
  cauto: 2,
  bri: 5,
  shq: 3,
  il: 4,
  res: 3,
  fps: 2,
  buzz: 2
} as const;
export type SettingKey = keyof typeof SETTING_RANGES;

export interface SaveData extends Partial<Record<SettingKey, number>> {
  started: 1;
  cr: number;
  hrs: number;
  jobs: number;
  name: string;
  perk: string;
  look: { top?: string; bot?: string; skin?: string; av?: string };
  cars: string[];
  car: string;
  dent?: Record<string, Dent>;
  homes: string[];
  rentH: string | null;
  home: string;
  pts: number;
  /** Credits owed in unpaid fines (v44). */
  debt: number;
  /** Play time in game minutes; rules run on it, not on the clock (v44). Missing on older saves. */
  pm?: number;
  /** Play minute when the current unpaid fines began (v45). */
  debtAt?: number;
  /** Where the player is in the mission chain (v47). Missing on older saves. */
  ms?: MissionState;
  /** Play minute before which officers leave unpaid fines alone (v45). */
  warnAt?: number;
  /** Vehicle held at City Police HQ until the impound fee is paid, or null (v45). */
  imp?: string | null;
  day: number;
  susp: number;
  wanted: number;
  heat: number;
  fines: number;
  lastOff: number;
  h: number;
  paints: Record<string, string>;
  log: Offence[];
  cond: Record<string, number>;
  en: number;
  /** Per race: best time, best medal, and the game day of the last finish with how many finishes that day. */
  race: Record<string, { best: number; m: number; d?: number; n?: number }>;
  goals: string[];
  gx: Record<string, 1>;
  radio: number;
  hl: number;
  snd: 0 | 1;
  vol?: number;
  autoq: 0 | 1;
  ink: 0 | 1 | 2;
  at: number;
}

export interface SaveEnvelope {
  app: typeof SAVE_APP;
  v: number;
  at: number;
  stats: unknown;
  passport?: unknown;
}

type Loose = Record<string, unknown>;

const isObj = (v: unknown): v is Loose => !!v && typeof v === 'object';
export const isColour = (c: unknown): c is string => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
/** A finite number clamped to [lo, hi], or the fallback. */
export const clampNum = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
const int = (v: unknown, lo: number, hi: number, fallback: number) => Math.round(clampNum(v, lo, hi, fallback));
const known = (list: unknown, ids: readonly string[]): string[] =>
  [...new Set(Array.isArray(list) ? list : [])].filter((x): x is string => typeof x === 'string' && ids.includes(x));
const bit = (v: unknown): 0 | 1 => (v ? 1 : 0);

/** Cleans a save from any source. Returns null when it is not a started game. */
export function sanitizeSave(raw: unknown, cat: SaveCatalog, now: number = Date.now()): SaveData | null {
  if (!isObj(raw) || !raw.started) return null;
  const s = raw;
  const look: SaveData['look'] = {};
  const L = isObj(s.look) ? s.look : {};
  for (const k of ['top', 'bot', 'skin'] as const) if (isColour(L[k])) look[k] = L[k] as string;
  if (typeof L.av === 'string' && cat.avatars.includes(L.av)) look.av = L.av;

  let cars = known(s.cars, cat.vehicles);
  if (!cars.length) cars = ['arc'];
  const car = typeof s.car === 'string' && cars.includes(s.car) ? s.car : (cars[0] as string);

  const homes = known(s.homes, cat.homes);
  const rentH = typeof s.rentH === 'string' && cat.homes.includes(s.rentH) ? s.rentH : null;
  const home =
    typeof s.home === 'string' &&
    cat.homes.includes(s.home) &&
    (s.home === 'hostel' || homes.includes(s.home) || rentH === s.home)
      ? s.home
      : 'hostel';

  const o: SaveData = {
    started: 1,
    cr: Math.max(0, int(s.cr, -1e6, 1e7, 0)),
    hrs: int(s.hrs, 0, 1e5, 0),
    jobs: int(s.jobs, 0, 1e5, 0),
    name:
      String(s.name || '')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, 18) || 'You',
    perk: typeof s.perk === 'string' && cat.characters.includes(s.perk) ? s.perk : 'visitor',
    look,
    cars,
    car,
    homes,
    rentH,
    home,
    pts: int(s.pts, 0, 12, 0),
    /* credits below zero (saves from v43 and before) become unpaid fines */
    debt: int(s.debt, 0, 1e7, 0) + Math.max(0, -int(s.cr, -1e6, 1e7, 0)),
    day: int(s.day, 0, 1e5, 0),
    susp: clampNum(s.susp, 0, 1e9, 0),
    wanted: clampNum(s.wanted, 0, 1e9, 0),
    heat: int(s.heat, 0, 3, 0),
    fines: int(s.fines, 0, 1e8, 0),
    lastOff: clampNum(s.lastOff, 0, 1e9, 0),
    h: clampNum(s.h, 0, 23.99, 7),
    paints: {},
    log: [],
    cond: {},
    en: clampNum(s.en, 0, 100, 100),
    race: {},
    goals: known(s.goals, cat.goals),
    gx: {},
    radio: int(s.radio, 0, 3, 0),
    hl: int(s.hl, 0, 2, 0),
    snd: s.snd === 0 ? 0 : 1,
    autoq: s.autoq === 0 ? 0 : 1,
    ink: s.ink === 0 ? 0 : s.ink === 1 ? 1 : 2,
    at: int(s.at, 0, 1e13, now)
  };

  if (isObj(s.dent)) {
    const dent: Record<string, Dent> = {};
    for (const [k, r] of Object.entries(s.dent).slice(0, 12)) {
      if (!isObj(r) || !Array.isArray(r.d) || !/^(m:)?[a-z0-9-]{1,24}$/.test(k)) continue;
      dent[k] = {
        d: (r.d as unknown[])
          .filter(
            (a): a is number[] =>
              Array.isArray(a) &&
              a.length === 7 &&
              a.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 20)
          )
          .slice(-20),
        h: Math.min(2, Math.max(0, Number(r.h) | 0)),
        t: bit(r.t),
        bf: bit(r.bf),
        br: bit(r.br),
        syn: bit(r.syn)
      };
    }
    o.dent = dent;
  }
  if (isObj(s.paints)) for (const k of cat.vehicles) if (isColour(s.paints[k])) o.paints[k] = s.paints[k] as string;
  o.log = (Array.isArray(s.log) ? s.log : [])
    .slice(0, 12)
    .filter(isObj)
    .map(f => ({
      n: String(f.n || '').slice(0, 60),
      f: int(f.f, 0, 1e6, 0),
      p: int(f.p, 0, 12, 0),
      by: f.by === 'camera' || f.by === 'police' || f.by === 'report' ? f.by : 'report',
      at: String(f.at || '').slice(0, 5)
    }));
  if (isObj(s.cond))
    for (const k of cat.vehicles) {
      const c = clampNum(s.cond[k], 0, 100, -1);
      if (c >= 0) o.cond[k] = c;
    }
  if (isObj(s.race))
    for (const k of ['0', '1', '2']) {
      const r = s.race[k];
      if (isObj(r)) {
        const rec: { best: number; m: number; d?: number; n?: number } = {
          best: clampNum(r.best, 0, 1e5, 0),
          m: int(r.m, 0, 3, 0)
        };
        if (typeof r.d === 'number' && typeof r.n === 'number') {
          rec.d = int(r.d, 0, 1e6, 0);
          rec.n = int(r.n, 0, 1000, 0);
        }
        o.race[k] = rec;
      }
    }
  if (isObj(s.gx)) for (const k of [...cat.goals, 'repair']) if (s.gx[k]) o.gx[k] = 1;
  for (const [k, n] of Object.entries(SETTING_RANGES) as Array<[SettingKey, number]>) {
    const v = s[k];
    if (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n) o[k] = v as number;
  }
  if (typeof s.pm === 'number' && Number.isFinite(s.pm) && s.pm >= 0) o.pm = Math.min(s.pm, 1.44e8);
  const minute = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
  if (o.debt > 0 && minute(s.debtAt)) o.debtAt = Math.min(s.debtAt, 1.44e8);
  if (minute(s.warnAt)) o.warnAt = Math.min(s.warnAt, 1.44e8);
  if (isObj(s.ms)) o.ms = cleanMissions(s.ms);
  o.imp = typeof s.imp === 'string' && o.cars.includes(s.imp) ? s.imp : null;
  if (typeof s.vol === 'number' && Number.isFinite(s.vol)) o.vol = Math.round(clampNum(s.vol, 0, 1, 1) * 20) / 20;
  return o;
}

/** Passport stamps: which of the eight learning hubs the player has visited. */
export function sanitizePassport(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((v): v is number => Number.isInteger(v) && v >= 0 && v < 8))];
}

const b64encode = (t: string): string => {
  const bytes = new TextEncoder().encode(t);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const b64decode = (t: string): string => {
  const bin = atob(t);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
};

/** The JSON text of an exported save. */
export function envelope(stats: unknown, passport: Iterable<number>, now: number = Date.now()): string {
  const e: SaveEnvelope = { app: SAVE_APP, v: SAVE_FORMAT, at: now, stats, passport: [...passport] };
  return JSON.stringify(e);
}

/** The short code players copy between devices: SC1. and the envelope in base64. */
export const saveCode = (json: string): string => CODE_PREFIX + b64encode(json);

export type ParsedSave = { ok: true; stats: SaveData; passport: number[] } | { ok: false };

/** Reads a pasted code or JSON file. Never throws. */
export function parseSave(text: unknown, cat: SaveCatalog): ParsedSave {
  let t = String(text ?? '').trim();
  let o: unknown;
  try {
    if (t.startsWith(CODE_PREFIX)) t = b64decode(t.slice(CODE_PREFIX.length).replace(/\s+/g, ''));
    o = JSON.parse(t);
  } catch {
    return { ok: false };
  }
  if (!isObj(o) || o.app !== SAVE_APP || !o.stats) return { ok: false };
  const stats = sanitizeSave(o.stats, cat);
  if (!stats) return { ok: false };
  return { ok: true, stats, passport: sanitizePassport(o.passport) };
}
