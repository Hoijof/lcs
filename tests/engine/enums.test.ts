import { describe, expect, it } from "vitest";
import {
  DIFFICULTY_VALUES,
  JUICEMAX,
  JUICEMIN,
  MAXATTRIBUTE,
  STARTYEAR,
} from "@/engine/types/constants";
import {
  Alignment,
  Attribute,
  Difficulty,
  GamePhase,
  Skill,
} from "@/engine/types/enums";

describe("Enumerations", () => {
  it("Alignment has correct numeric values", () => {
    expect(Alignment.ARCHCONSERVATIVE).toBe(-2);
    expect(Alignment.CONSERVATIVE).toBe(-1);
    expect(Alignment.MODERATE).toBe(0);
    expect(Alignment.LIBERAL).toBe(1);
    expect(Alignment.ELITE_LIBERAL).toBe(2);
  });

  it("has all 7 attributes", () => {
    const attrs = Object.values(Attribute).filter((v) => typeof v === "string");
    expect(attrs).toHaveLength(7);
  });

  it("has all 31 skills", () => {
    const skills = Object.values(Skill).filter((v) => typeof v === "string");
    // Game doc says "30" but actually lists 31 (13 combat + 8 infiltration + 10 activism)
    expect(skills).toHaveLength(31);
  });

  it("difficulty values are ordered", () => {
    expect(DIFFICULTY_VALUES[Difficulty.EASY]).toBeLessThan(
      DIFFICULTY_VALUES[Difficulty.HARD],
    );
    expect(DIFFICULTY_VALUES[Difficulty.HARD]).toBeLessThan(
      DIFFICULTY_VALUES[Difficulty.IMPOSSIBLE],
    );
  });

  it("has 9 game phases", () => {
    const phases = Object.values(GamePhase).filter(
      (v) => typeof v === "string",
    );
    expect(phases).toHaveLength(9);
  });
});

describe("Constants", () => {
  it("has correct global values", () => {
    expect(MAXATTRIBUTE).toBe(99);
    expect(JUICEMIN).toBe(-50);
    expect(JUICEMAX).toBe(1000);
    expect(STARTYEAR).toBe(2017);
  });
});
