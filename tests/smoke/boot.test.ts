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
    } finally {
      console.error = orig;
      console.warn = origWarn;
    }
    expect(errors).toEqual([]);
  }, 120_000);
});
