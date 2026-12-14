import { describe, expect, it } from 'vitest';
import { frames } from './setup';

type Game = {
  G: Record<string, unknown>;
  stats: Record<string, unknown>;
  life: Record<string, (...a: unknown[]) => unknown>;
  clock: { h: number };
  begin: (from: string) => void;
  setClock: (h: number) => void;
  ride: (si: number) => unknown;
  walk: () => unknown;
  callCar: () => unknown;
  travel: (x: number, z: number) => unknown;
  dbg: {
    v17: { chaseStart: (h: number, why: string) => void; chaseEnd: () => void };
    NPC: { kind?: string; off?: boolean; p: { x: number; z: number } }[];
    ppos: { x: number; z: number };
    v20: { LIFE: { wchk: number } };
    v46: {
      RACES: { x: number; z: number; par: number[]; pay: number[] }[];
      V5: { race: null | { go: boolean; t: number; rv: { rv: null | { clock: number; fin: number } }[] } };
      raceStart: (i: number) => string;
      raceEnd: (R: unknown, T: number) => void;
      raceStop: (why?: string) => void;
    };
    v47: {
      WKH: { n: number };
      curBody: () => string;
      heroM: () => number;
      VP: { top: number };
      BOPS: { ms: number }[];
    };
  };
  jobStart: (k: string) => string | null;
  jobStop: () => void;
  jobWhy: () => string;
};
const w = window as unknown as { __stacks?: { started: Promise<void>; game: () => Game | null } };

describe('game boot', () => {
  it('starts, builds the city and runs frames without errors', async () => {
    const errors: string[] = [];
    const orig = console.error;
    const origWarn = console.warn;
    console.error = (...a: unknown[]) => errors.push(a.map(String).join(' '));
    console.warn = (...a: unknown[]) => errors.push('warn: ' + a.map(String).join(' '));
    try {
      await import('../../src/game/engine.js');
      expect(w.__stacks).toBeTruthy();
      await w.__stacks!.started;
      expect(document.body.classList.contains('nogl')).toBe(false);
      for (let i = 0; i < 30; i++) frames.loop?.();
      const game = w.__stacks!.game();
      expect(game).toBeTruthy();
      expect(frames.count).toBeGreaterThan(10);

      // The 3D people load from public/people/*.glb.
      const stage = document.getElementById('stage')!;
      for (let t = 0; t < 600 && !stage.classList.contains('crowd'); t++) await new Promise(r => setTimeout(r, 50));
      expect(stage.classList.contains('crowd')).toBe(true);

      // A new game from the title screen saves format 16.
      game!.life.newGame!({ name: 'Test', perk: 'student', car: 'arc', home: 'hostel' });
      for (let i = 0; i < 30; i++) frames.loop?.();
      expect(game!.stats.started).toBe(1);
      expect(game!.stats.cr).toBe(1200);
      const saved = Object.keys(localStorage).find(k => k.startsWith('stacks-'));
      expect(saved).toBeTruthy();

      // Buying a car, then a save export and import, go through the typed save module.
      const life = game!.life;
      expect(life.buyCar!('pip')).toMatch(/ok|cash|space/);
      const text = life.exportSave!(0) as string;
      expect(JSON.parse(text)).toMatchObject({ app: 'stacks-city', v: 16 });
      const code = life.saveCode!(0) as string;
      expect(code.startsWith('SC1.')).toBe(true);
      expect(life.importSave!(code, 1)).not.toBe('bad');
      expect(life.importSave!('not a save', 1)).toBe('bad');
      for (let i = 0; i < 10; i++) frames.loop?.();

      // v44 rules: play time, wanted and unpaid fines.
      const st = game!.stats as Record<string, number>;
      game!.begin('plaza');
      for (let i = 0; i < 10; i++) frames.loop?.();
      const pm0 = st.pm as number;
      const day0 = st.day as number;
      expect(typeof pm0).toBe('number');
      // Jumping the time of day changes neither the day (rent) nor play time.
      game!.setClock((game!.clock.h + 20) % 24);
      for (let i = 0; i < 5; i++) frames.loop?.();
      game!.setClock((game!.clock.h + 20) % 24);
      for (let i = 0; i < 5; i++) frames.loop?.();
      expect(st.day).toBe(day0);
      expect((st.pm as number) - pm0).toBeLessThan(30);
      // No sleeping, napping or riding while the police want you.
      st.wanted = (st.pm as number) + 300;
      expect(life.sleep!()).toBe('wanted');
      expect(life.nap!()).toBe('wanted');
      expect(game!.ride(0)).toBe('wanted');
      expect(life.hqPay!('wanted')).toMatch(/ok|cash/);
      st.wanted = 0;
      if (life.wanted!()) expect(life.hqPay!('wanted')).toBe('ok');
      // Credits below zero become unpaid fines; buying waits until they are paid at HQ.
      st.cr = -250;
      for (let i = 0; i < 3; i++) frames.loop?.();
      expect(st.cr).toBe(0);
      expect(st.debt).toBe(250);
      const homes = (life as unknown as { HOMES: { id: string }[] }).HOMES;
      const home = homes.find(x => x.id !== 'hostel')!;
      expect(life.buyHome!(home.id)).toBe('debt');
      st.cr = 100;
      expect(life.hqPay!('debt')).toBe('part');
      expect(st).toMatchObject({ cr: 0, debt: 150 });
      st.cr = 1000;
      expect(life.hqPay!('debt')).toBe('ok');
      expect(st).toMatchObject({ cr: 850, debt: 0 });
      // Sleeping moves play time on to the next 07:00.
      const before = st.pm as number;
      const h = game!.clock.h;
      expect(life.sleep!()).toBe('07:00');
      expect((st.pm as number) - before).toBeCloseTo(Math.round(((((7 - h) % 24) + 24) % 24) * 60), 0);
      for (let i = 0; i < 5; i++) frames.loop?.();

      // v45 police: impound, respray and unpaid fines.
      const G = game!.G as Record<string, number | boolean | null>;
      const lf = life as unknown as Record<string, unknown> & {
        DEAL: { x: number; z: number };
        chase: { on: boolean; seen: boolean; heat: number };
        IMPOUND_FEE: number;
      };
      st.cr = 2000;
      G.vx = G.vz = G.vf = 0;
      if (!G.walk) expect(game!.walk()).toBe('out');
      (st as unknown as Record<string, unknown>).imp = st.car;
      expect(game!.walk()).toBe('impound');
      expect(game!.callCar()).toBe('impound');
      expect(game!.travel(0, 0)).toBe('impound');
      expect(life.tow!()).toBe('impound');
      expect(life.hqPay!('impound')).toBe('ok');
      expect(st.cr).toBe(2000 - lf.IMPOUND_FEE);
      expect(game!.walk()).toBe('in');
      // A respray at Northline Motors ends a chase only out of sight.
      game!.dbg.v17.chaseStart(2, 'test');
      expect(lf.chase.on).toBe(true);
      G.x = lf.DEAL.x + 30;
      G.z = lf.DEAL.z;
      expect(life.respray!()).toBe('far');
      G.x = lf.DEAL.x;
      lf.chase.seen = true;
      expect(life.respray!()).toBe('seen');
      lf.chase.seen = false;
      const cr0 = st.cr as number;
      const paint0 = (st as unknown as { paints: Record<string, string> }).paints[st.car as unknown as string];
      expect(life.respray!()).toBe('ok');
      expect(lf.chase.on).toBe(false);
      expect(st.cr).toBe(cr0 - 400);
      expect((st as unknown as { paints: Record<string, string> }).paints[st.car as unknown as string]).not.toBe(
        paint0
      );
      expect(life.respray!()).toBe('none');
      // Fines owed for a day put you on the police's list until they are paid.
      st.debt = 300;
      for (let i = 0; i < 3; i++) frames.loop?.();
      expect(typeof st.debtAt).toBe('number');
      expect(life.overdue!()).not.toBe('now');
      st.debtAt = (st.pm as number) - 1500;
      expect(life.overdue!()).toBe('now');
      // An officer nearby starts the chase; none starts close to City Police HQ.
      st.warnAt = 0;
      const hq = (life as unknown as { HQ: { x: number; z: number } }).HQ;
      const cop = game!.dbg.NPC.find(
        n => n.kind === 'police' && !n.off && Math.hypot(n.p.x - hq.x, n.p.z - hq.z) > 150
      );
      expect(cop).toBeTruthy();
      G.x = cop!.p.x + 15;
      G.z = cop!.p.z;
      game!.dbg.v20.LIFE.wchk = 0;
      frames.loop?.();
      expect(lf.chase.on).toBe(true);
      game!.dbg.v17.chaseEnd();
      expect(life.hqPay!('debt')).toBe('ok');
      for (let i = 0; i < 3; i++) frames.loop?.();
      expect(st.debtAt).toBeUndefined();
      expect(life.overdue!()).toBeNull();
      // v46: three rivals race you, places pay, and repeats the same day pay less.
      const rc = game!.dbg.v46;
      const R0 = rc.RACES[0]!;
      G.x = R0.x;
      G.z = R0.z;
      expect(rc.raceStart(0)).toBe('ok');
      const rivals = rc.V5.race!.rv;
      expect(rivals.length).toBe(3);
      for (let i = 0; i < 5; i++) frames.loop?.();
      expect(rivals.every(n => n.rv && n.rv.clock === 0)).toBe(true);
      rc.V5.race!.go = true;
      for (let i = 0; i < 10; i++) frames.loop?.();
      expect(rc.V5.race).toBeTruthy();
      expect(rivals.every(n => n.rv && n.rv.clock > 0)).toBe(true);
      const crA = st.cr as number;
      rc.raceEnd(R0, R0.par[2]! - 1);
      expect(rivals.every(n => n.rv === null)).toBe(true);
      const won = (st.cr as number) - crA;
      expect(won).toBe(
        Math.round(120 * (lf.live as { race: number }).race) +
          Math.round(R0.pay[2]! * (lf.live as { race: number }).race)
      );
      const rec = (st.race as unknown as Record<string, { n: number; m: number }>)['0']!;
      expect(rec.n).toBe(1);
      expect(rec.m).toBe(3);
      G.x = R0.x;
      G.z = R0.z;
      expect(rc.raceStart(0)).toBe('ok');
      const crB = st.cr as number;
      rc.raceEnd(R0, R0.par[2]! - 1);
      expect((st.cr as number) - crB).toBe(Math.round(120 * 0.6 * (lf.live as { race: number }).race));
      expect((st.race as unknown as Record<string, { n: number }>)['0']!.n).toBe(2);
      for (let i = 0; i < 5; i++) frames.loop?.();
      // v47: taxi fares, a bus shift and the mission chain.
      type Job = {
        k: string;
        stage: number;
        x: number;
        z: number;
        wait?: number;
        dw?: number;
        fares?: number;
        earned: number;
        drv?: number;
        q?: number[];
        n?: number;
      };
      const job = () => G.job as unknown as Job | null;
      const goTo = (x: number, z: number) => {
        G.x = x;
        G.z = z;
        G.vf = 0;
        G.vx = 0;
        G.vz = 0;
        for (let i = 0; i < 3; i++) frames.loop?.();
      };
      type Ms = { id: string; done: boolean; now: boolean; c: number }[];
      const missions = () => life.missions!() as Ms;
      expect(missions().find(m => m.now)!.id).toBe('fares');
      expect(game!.jobStart('taxi')).toMatch(/Taxi shift started/);
      const crT = st.cr as number;
      for (let f = 0; f < 3; f++) {
        for (let tries = 0; tries < 20 && job()!.stage === 2; tries++) {
          job()!.wait = 0;
          frames.loop?.();
        }
        expect(job()!.stage).toBe(0);
        goTo(job()!.x, job()!.z);
        expect(job()!.stage).toBe(1);
        goTo(job()!.x, job()!.z);
        expect(job()!.stage).toBe(2);
        expect(job()!.fares).toBe(f + 1);
      }
      // Two fares finish the first mission and a clean third finishes the second.
      expect(
        missions()
          .filter(m => m.done)
          .map(m => m.id)
      ).toEqual(['fares', 'smooth']);
      expect((st.cr as number) - crT).toBeGreaterThan(300);
      game!.jobStop();
      expect(job()).toBeNull();
      // The police end a shift.
      expect(game!.jobStart('taxi')).toBeTruthy();
      game!.dbg.v17.chaseStart(1, 'test');
      frames.loop?.();
      expect(job()).toBeNull();
      expect(game!.jobStart('bus')).toBeNull();
      expect(game!.jobWhy()).toMatch(/police/);
      game!.dbg.v17.chaseEnd();
      // A bus shift: take over at the nearest stop, serve six stops, get your car back.
      const v47 = game!.dbg.v47;
      expect(game!.jobStart('bus')).toMatch(/take over/);
      goTo(job()!.x, job()!.z);
      expect(job()!.drv).toBe(1);
      expect(v47.curBody()).toMatch(/^m:bus/);
      expect(v47.heroM()).toBeGreaterThan(3);
      expect(v47.VP.top).toBe(15);
      const crB2 = st.cr as number;
      const jobsB = st.jobs as number;
      for (let k = 0; k < 6; k++) {
        goTo(job()!.x, job()!.z);
        job()!.dw = 3;
        frames.loop?.();
      }
      expect(job()).toBeNull();
      expect(v47.curBody()).toBe('arc');
      expect(st.jobs).toBe(jobsB + 1);
      const pay = (lf.live as { pay: number }).pay;
      const shift = (st.cr as number) - crB2;
      // 6 stops on time, the bonus, and the Learn the line mission (200), all without knocks.
      if (v47.WKH.n === 0) expect(shift).toBe(6 * Math.round(25 * pay) + Math.round(160 * pay) + 200);
      else expect(shift).toBeGreaterThan(200);
      expect(missions().find(m => m.now)!.id).toBe('kits');
      for (let i = 0; i < 5; i++) frames.loop?.();
    } finally {
      console.error = orig;
      console.warn = origWarn;
    }
    expect(errors).toEqual([]);
  }, 120_000);
});
