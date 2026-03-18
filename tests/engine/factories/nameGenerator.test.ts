import { describe, expect, it } from "vitest";
import { GameRNG } from "@/engine/core/random";
import { generateName } from "@/engine/factories/nameGenerator";

describe("Name Generator", () => {
  it("generates male names", () => {
    const rng = new GameRNG(42);
    const name = generateName("MALE", rng);
    expect(name.givenName).toBeTruthy();
    expect(name.surname).toBeTruthy();
  });

  it("generates female names", () => {
    const rng = new GameRNG(42);
    const name = generateName("FEMALE", rng);
    expect(name.givenName).toBeTruthy();
    expect(name.surname).toBeTruthy();
  });

  it("generates neutral names", () => {
    const rng = new GameRNG(42);
    const name = generateName("NEUTRAL", rng);
    expect(name.givenName).toBeTruthy();
    expect(name.surname).toBeTruthy();
  });

  it("RANDOM gender picks a valid name", () => {
    const rng = new GameRNG(42);
    const name = generateName("RANDOM", rng);
    expect(name.givenName).toBeTruthy();
    expect(name.surname).toBeTruthy();
  });

  it("MALE_BIAS and FEMALE_BIAS produce names", () => {
    expect(generateName("MALE_BIAS", new GameRNG(1)).givenName).toBeTruthy();
    expect(generateName("FEMALE_BIAS", new GameRNG(1)).givenName).toBeTruthy();
  });

  it("deterministic for same seed", () => {
    const name1 = generateName("MALE", new GameRNG(123));
    const name2 = generateName("MALE", new GameRNG(123));
    expect(name1).toEqual(name2);
  });

  it("different seeds produce different names", () => {
    const name1 = generateName("MALE", new GameRNG(1));
    const name2 = generateName("MALE", new GameRNG(999));
    // Could theoretically collide but astronomically unlikely with large name lists
    expect(
      name1.givenName !== name2.givenName || name1.surname !== name2.surname,
    ).toBe(true);
  });
});
