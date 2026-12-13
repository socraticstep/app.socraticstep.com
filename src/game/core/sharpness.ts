/* How many pixels the game draws per CSS pixel.

   Auto (mode 0) starts at the device's best, capped at 1.75 (1.5 on small or weak devices),
   and watches frame times in two-second windows. A slow window lowers the ratio by a quarter,
   down to 0.75; three quick windows in a row raise it again. Sharp (1) holds up to 2,
   Faster (2) holds 1. Battery saver halves the frame rate, so its thresholds are wider. */

export const SharpMode = { Auto: 0, Sharp: 1, Faster: 2 } as const;
export type SharpMode = (typeof SharpMode)[keyof typeof SharpMode];

export interface SharpnessOptions {
  /** The device pixel ratio, read on every call because it changes when a window moves screens. */
  dpr: () => number;
  /** A small or weak device: a lower ceiling. */
  low: boolean;
}

const WINDOW_MS = 2000;
const STEP = 0.25;
const FLOOR = 0.75;

export class Sharpness {
  mode: SharpMode = SharpMode.Auto;
  /** The current automatic ratio. 9 means "not lowered yet": it is clamped to the ceiling. */
  dyn = 9;
  private last = 0;
  private sum = 0;
  private count = 0;
  private windowStart = 0;
  private good = 0;

  constructor(private readonly opt: SharpnessOptions) {}

  private ceiling(): number {
    return Math.min(this.opt.dpr(), this.opt.low ? 1.5 : 1.75);
  }

  /** The ratio to draw at now. */
  ratio(): number {
    const d = this.opt.dpr();
    if (this.mode === SharpMode.Sharp) return Math.min(d, 2);
    if (this.mode === SharpMode.Faster) return Math.min(d, 1);
    const cap = this.ceiling();
    return Math.max(Math.min(FLOOR, cap), Math.min(cap, this.dyn));
  }

  /** Starts Auto again from the device's best. */
  reset(mode: SharpMode = this.mode): void {
    this.mode = mode;
    this.dyn = 9;
    this.good = 0;
  }

  /** Call once per drawn frame. Returns the ratio to use. Gaps of 250 ms or more (a hidden tab, a pause) are ignored. */
  frame(now: number, batterySaver = false): number {
    const gap = now - this.last;
    this.last = now;
    if (gap > 0 && gap < 250) {
      this.sum += gap;
      this.count++;
    }
    if (now - this.windowStart > WINDOW_MS) {
      const avg = this.count > 20 ? this.sum / this.count : 0;
      const cap = this.ceiling();
      const slow = batterySaver ? 40 : 27;
      const quick = batterySaver ? 35 : 18.5;
      this.sum = this.count = 0;
      this.windowStart = now;
      if (this.mode === SharpMode.Auto && avg) {
        if (this.dyn > cap) this.dyn = cap;
        if (avg > slow && this.dyn > FLOOR) {
          this.dyn = Math.max(FLOOR, this.dyn - STEP);
          this.good = 0;
        } else if (avg < quick && this.dyn < cap) {
          if (++this.good >= 3) {
            this.dyn = Math.min(cap, this.dyn + STEP);
            this.good = 0;
          }
        } else this.good = 0;
      }
    }
    return this.ratio();
  }
}
