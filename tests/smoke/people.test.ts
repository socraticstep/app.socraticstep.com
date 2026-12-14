import { describe, expect, it } from 'vitest';
import { frames } from './setup';

type Game = {
  life: { newGame: (o: Record<string, string>) => void };
  map: { places: [string, number, number][] };
  setClock: (h: number) => void;
  travel: (x: number, z: number) => void;
};
type Audit = (R?: number) => { o: Record<string, number>; walkers: [number, number, number][] };
const w = window as unknown as {
  __stacks?: { started: Promise<void>; game: () => Game | null };
  __pplAudit?: Audit;
};

/* The street crowd near the camera, over simulated minutes at several places and hours: nobody stands or walks inside a
   building, a stair tower or a kiosk, crosses a road away from a crossing, stands inside another person, or walks on the spot. */
describe('people in the street', () => {
  it('walk round things, cross at crossings and keep their distance', async () => {
    let t = 1000;
    const realNow = performance.now.bind(performance);
    performance.now = () => t;
    try {
      await import('../../src/game/engine.js');
      await w.__stacks!.started;
      const game = w.__stacks!.game()!;
      game.life.newGame({ name: 'Test', perk: 'student', car: 'arc', home: 'hostel' });
      const stage = document.getElementById('stage')!;
      for (let k = 0; k < 600 && !stage.classList.contains('crowd'); k++) await new Promise(r => setTimeout(r, 50));
      const run = (sec: number) => {
        for (let i = 0; i < sec * 25; i++) {
          t += 40;
          frames.loop?.();
        }
      };
      const audit = w.__pplAudit!;
      expect(audit(1e9).o.spotBld).toBe(0);
      expect(audit(1e9).o.robots).toBe(0);
      const tot = { stuck: 0, walkers: 0, n: 0, inBld: 0, road: 0, inCar: 0, overlap: 0, legBld: 0, legRoad: 0 };
      type Key = keyof typeof tot;
      const places = game.map.places.slice(0, 6);
      for (const h of [9, 13, 18]) {
        game.setClock(h);
        for (const [, x, z] of places) {
          game.travel(x, z);
          run(3);
          let prev: Map<number, [number, number, number]> | null = null;
          for (let s = 0; s < 4; s++) {
            run(2);
            const r = audit(44);
            for (const [k, v] of Object.entries(r.o)) if (k in tot) tot[k as Key] += v;
            if (prev)
              for (const q of r.walkers) {
                const p = prev.get(q[0]);
                tot.walkers++;
                if (p && Math.hypot(p[1] - q[1], p[2] - q[2]) < 0.3) tot.stuck++;
              }
            prev = new Map(r.walkers.map(q => [q[0], q]));
          }
        }
      }
      process.stderr.write('people audit ' + JSON.stringify(tot) + '\n');
      expect(tot.n).toBeGreaterThan(300);
      expect(tot.inBld).toBeLessThanOrEqual(2);
      expect(tot.legBld).toBeLessThanOrEqual(3);
      expect(tot.legRoad).toBeLessThanOrEqual(3);
      expect(tot.road).toBeLessThanOrEqual(3);
      expect(tot.overlap).toBeLessThanOrEqual(Math.ceil(tot.n * 0.01));
      expect(tot.stuck).toBeLessThanOrEqual(2);
    } finally {
      performance.now = realNow;
    }
  }, 300_000);
});
