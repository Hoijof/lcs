/**
 * Seeded PRNG using mulberry32 algorithm.
 * Produces deterministic output for reproducible gameplay and testing.
 */
export class GameRNG {
  private state: number;

  constructor(seed: number) {
    this.state = seed | 0;
  }

  /** Returns a float in [0, 1) */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns an integer in [0, n). Returns 0 if n <= 0. */
  random(n: number): number {
    if (n <= 0) return 0;
    return Math.floor(this.next() * n);
  }

  /** Returns an integer in [min, max] (inclusive). */
  randomRange(min: number, max: number): number {
    return min + this.random(max - min + 1);
  }

  /** Returns the current internal state (for save/restore). */
  getState(): number {
    return this.state;
  }

  /** Restores internal state (for save/restore). */
  setState(state: number): void {
    this.state = state | 0;
  }
}
