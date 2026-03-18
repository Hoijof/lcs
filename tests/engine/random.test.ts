import { describe, expect, it } from "vitest";
import { GameRNG } from "@/engine/core/random";

describe("GameRNG", () => {
  it("produces deterministic output for same seed", () => {
    const rng1 = new GameRNG(12345);
    const rng2 = new GameRNG(12345);
    const results1 = Array.from({ length: 10 }, () => rng1.next());
    const results2 = Array.from({ length: 10 }, () => rng2.next());
    expect(results1).toEqual(results2);
  });

  it("random(n) returns 0 to n-1", () => {
    const rng = new GameRNG(42);
    for (let i = 0; i < 100; i++) {
      const val = rng.random(10);
      expect(val).toBeGreaterThanOrEqual(0);
      expect(val).toBeLessThan(10);
    }
  });

  it("random(0) returns 0", () => {
    const rng = new GameRNG(42);
    expect(rng.random(0)).toBe(0);
  });

  it("different seeds produce different output", () => {
    const rng1 = new GameRNG(1);
    const rng2 = new GameRNG(2);
    const results1 = Array.from({ length: 10 }, () => rng1.next());
    const results2 = Array.from({ length: 10 }, () => rng2.next());
    expect(results1).not.toEqual(results2);
  });

  it("randomRange returns values within inclusive range", () => {
    const rng = new GameRNG(42);
    for (let i = 0; i < 100; i++) {
      const val = rng.randomRange(5, 10);
      expect(val).toBeGreaterThanOrEqual(5);
      expect(val).toBeLessThanOrEqual(10);
    }
  });
});
