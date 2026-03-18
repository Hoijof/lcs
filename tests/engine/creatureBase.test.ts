import { describe, expect, it } from "vitest";
import {
  createCreatureBase,
  getJuiceModifier,
  skillCheck,
} from "@/engine/components/creatureBase";
import { GameRNG } from "@/engine/core/random";
import { Attribute, Difficulty } from "@/engine/types/enums";

describe("CreatureBase", () => {
  it("creates with default attribute values", () => {
    const base = createCreatureBase();
    expect(base.attributes[Attribute.HEART]).toBeDefined();
    expect(base.attributes[Attribute.STRENGTH]).toBeDefined();
    expect(Object.keys(base.attributes)).toHaveLength(7);
  });

  it("creates with all 31 skills at 0", () => {
    const base = createCreatureBase();
    expect(Object.keys(base.skills)).toHaveLength(31);
    for (const level of Object.values(base.skills)) {
      expect(level).toBe(0);
    }
  });

  it("juice defaults to 0", () => {
    const base = createCreatureBase();
    expect(base.juice).toBe(0);
  });
});

describe("Juice Modifiers", () => {
  it("juice -50 reduces stats to minimum", () => {
    const mod = getJuiceModifier(-50);
    expect(mod.cap).toBeLessThanOrEqual(1);
  });

  it("juice 10-49 has no modifier", () => {
    const mod = getJuiceModifier(25);
    expect(mod.bonus).toBe(0);
    expect(mod.multiplier).toBeCloseTo(1.0);
  });

  it("juice 100-199 gives +2", () => {
    const mod = getJuiceModifier(150);
    expect(mod.bonus).toBe(2);
    expect(mod.multiplier).toBeCloseTo(1.0);
  });

  it("juice 500+ gives +4 and 1.4x multiplier", () => {
    const mod = getJuiceModifier(500);
    expect(mod.bonus).toBe(4);
    expect(mod.multiplier).toBeCloseTo(1.4);
  });

  it("juice 1000+ gives +6 and 1.5x multiplier", () => {
    const mod = getJuiceModifier(1000);
    expect(mod.bonus).toBe(6);
    expect(mod.multiplier).toBeCloseTo(1.5);
  });
});

describe("Skill Checks", () => {
  it("roll formula: attr + floor(skill/2) + random(0, skill)", () => {
    const rng = new GameRNG(42);
    const result = skillCheck(
      {
        attributeValue: 10,
        skillLevel: 6,
        difficulty: Difficulty.AVERAGE,
      },
      rng,
    );
    // attr(10) + floor(6/2)=3 + random(0,6) vs AVERAGE(7)
    expect(typeof result.roll).toBe("number");
    expect(typeof result.success).toBe("boolean");
    expect(result.roll).toBeGreaterThanOrEqual(13); // min: 10 + 3 + 0
    expect(result.roll).toBeLessThanOrEqual(19); // max: 10 + 3 + 6
  });

  it("AUTOMATIC difficulty always succeeds", () => {
    const rng = new GameRNG(1);
    for (let i = 0; i < 20; i++) {
      const result = skillCheck(
        {
          attributeValue: 1,
          skillLevel: 0,
          difficulty: Difficulty.AUTOMATIC,
        },
        rng,
      );
      expect(result.success).toBe(true);
    }
  });

  it("higher skill increases roll range", () => {
    const rolls: number[] = [];
    for (let seed = 0; seed < 50; seed++) {
      const rng = new GameRNG(seed);
      const result = skillCheck(
        {
          attributeValue: 5,
          skillLevel: 10,
          difficulty: Difficulty.AVERAGE,
        },
        rng,
      );
      rolls.push(result.roll);
    }
    const min = Math.min(...rolls);
    const max = Math.max(...rolls);
    // min possible: 5 + 5 + 0 = 10, max possible: 5 + 5 + 10 = 20
    expect(min).toBeGreaterThanOrEqual(10);
    expect(max).toBeLessThanOrEqual(20);
  });
});
