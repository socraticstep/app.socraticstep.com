import { describe, expect, it } from 'vitest';
import { frames } from './setup';

type Game = {
  G: Record<string, unknown>;
  stats: Record<string, unknown>;
  life: Record<string, (...a: unknown[]) => unknown>;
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
    } finally {
      console.error = orig;
      console.warn = origWarn;
    }
    expect(errors).toEqual([]);
  }, 120_000);
});
