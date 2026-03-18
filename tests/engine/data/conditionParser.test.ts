import { describe, expect, it } from "vitest";
import { evaluateCondition } from "@/engine/data/conditionParser";
import { Alignment } from "@/engine/types/enums";

describe("Condition Parser", () => {
  const laws: Record<string, number> = {
    GUN_CONTROL: Alignment.MODERATE, // 0
    FREE_SPEECH: Alignment.LIBERAL, // 1
    DEATH_PENALTY: Alignment.CONSERVATIVE, // -1
    POLICE: Alignment.ARCHCONSERVATIVE, // -2
  };

  it("returns true for empty/null/undefined conditions", () => {
    expect(evaluateCondition("", laws)).toBe(true);
    expect(evaluateCondition(undefined as any, laws)).toBe(true);
    expect(evaluateCondition(null as any, laws)).toBe(true);
  });

  it("evaluates equality (=)", () => {
    expect(evaluateCondition("LAW:GUN_CONTROL:=:0", laws)).toBe(true);
    expect(evaluateCondition("LAW:GUN_CONTROL:=:1", laws)).toBe(false);
  });

  it("evaluates less than (<)", () => {
    expect(evaluateCondition("LAW:DEATH_PENALTY:<:0", laws)).toBe(true);
    expect(evaluateCondition("LAW:DEATH_PENALTY:<:-1", laws)).toBe(false);
  });

  it("evaluates greater than (>)", () => {
    expect(evaluateCondition("LAW:FREE_SPEECH:>:0", laws)).toBe(true);
    expect(evaluateCondition("LAW:FREE_SPEECH:>:1", laws)).toBe(false);
  });

  it("evaluates less than or equal (<=)", () => {
    expect(evaluateCondition("LAW:GUN_CONTROL:<=:0", laws)).toBe(true);
    expect(evaluateCondition("LAW:GUN_CONTROL:<=:-1", laws)).toBe(false);
  });

  it("evaluates greater than or equal (>=)", () => {
    expect(evaluateCondition("LAW:FREE_SPEECH:>=:1", laws)).toBe(true);
    expect(evaluateCondition("LAW:FREE_SPEECH:>=:2", laws)).toBe(false);
  });

  it("handles AND conditions (&)", () => {
    expect(
      evaluateCondition("LAW:GUN_CONTROL:=:0&LAW:FREE_SPEECH:>:0", laws),
    ).toBe(true);
    expect(
      evaluateCondition("LAW:GUN_CONTROL:=:1&LAW:FREE_SPEECH:>:0", laws),
    ).toBe(false);
  });

  it("handles OR conditions (|)", () => {
    expect(
      evaluateCondition("LAW:GUN_CONTROL:=:1|LAW:FREE_SPEECH:>:0", laws),
    ).toBe(true);
    expect(
      evaluateCondition("LAW:GUN_CONTROL:=:1|LAW:FREE_SPEECH:>:1", laws),
    ).toBe(false);
  });

  it("handles negative values", () => {
    expect(evaluateCondition("LAW:POLICE:=:-2", laws)).toBe(true);
    expect(evaluateCondition("LAW:DEATH_PENALTY:>=:-1", laws)).toBe(true);
  });
});
