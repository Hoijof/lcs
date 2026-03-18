import { describe, it, expect, beforeEach } from "vitest";
import {
  initializeGame,
  type FounderConfig,
} from "@/engine/factories/founderFactory";
import { EntityRegistry } from "@/engine/ecs/entity";
import { GameRNG } from "@/engine/core/random";
import { GameFlag } from "@/engine/types/enums";
import type {
  CreatureInfo,
  Liberal,
  LCSState,
  Squad,
} from "@/engine/types/interfaces";

describe("initializeGame", () => {
  let config: FounderConfig;

  beforeEach(() => {
    config = {
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "We need a slogan!",
      seed: 42,
    };
  });

  it("should return world, city, locations, and founder", () => {
    const result = initializeGame(config);
    expect(result.world).toBeDefined();
    expect(result.city).toBeDefined();
    expect(result.locations.length).toBeGreaterThan(0);
    expect(result.founder).toBeDefined();
    expect(result.registry).toBeInstanceOf(EntityRegistry);
    expect(result.rng).toBeInstanceOf(GameRNG);
    expect(result.gameFlag).toBe(GameFlag.NORMAL);
  });

  it("should create founder with correct name and alignment", () => {
    const result = initializeGame(config);
    const info = result.founder.getComponent<CreatureInfo>("CreatureInfo");
    expect(info.givenName).toBe("Max");
    expect(info.surname).toBe("Power");
    expect(info.alignment).toBe(2); // ELITE_LIBERAL
  });

  it("should attach Liberal component to founder", () => {
    const result = initializeGame(config);
    expect(result.founder.hasComponent("Liberal")).toBe(true);
    const lib = result.founder.getComponent<Liberal>("Liberal");
    expect(lib.status).toBe(0); // LiberalStatus.ACTIVE
    expect(lib.homeBaseGuid).not.toBeNull();
  });

  it("should set founder as LCS founder with correct slogan", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCS");
    expect(lcs.founderGuid).toBe(result.founder.guid);
    expect(lcs.slogan).toBe("We need a slogan!");
  });

  it("should create initial squad containing founder", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCS");
    expect(lcs.squads.length).toBe(1);
    expect(lcs.squads[0].members).toContain(result.founder.guid);
    expect(lcs.squads[0].name).toBe("Liberal Crime Squad");
  });

  it("should set starting money to $200", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCS");
    expect(lcs.money).toBe(200);
  });

  it("should respect difficulty flag", () => {
    config.difficulty = GameFlag.NIGHTMARE;
    const result = initializeGame(config);
    expect(result.gameFlag).toBe(GameFlag.NIGHTMARE);
  });
});
