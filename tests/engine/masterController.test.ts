import { describe, expect, it } from "vitest";
import { createGameStore } from "@/engine/core/masterController";
import { initializeGame } from "@/engine/factories/founderFactory";
import { Activity, GameFlag, GamePhase } from "@/engine/types/enums";
import type { Liberal } from "@/engine/types/interfaces";

describe("MasterController", () => {
  it("initializes in BASE phase", () => {
    const store = createGameStore();
    expect(store.getState().phase).toBe(GamePhase.BASE);
  });

  it("advances phases in correct order", () => {
    const store = createGameStore();
    store.getState().advancePhase();
    expect(store.getState().phase).toBe(GamePhase.TROUBLE);
    store.getState().advancePhase();
    expect(store.getState().phase).toBe(GamePhase.ACTIVITY);
  });

  it("wraps from DAILY_CLEANUP back to BASE", () => {
    const store = createGameStore();
    // Advance through all 9 phases
    for (let i = 0; i < 9; i++) {
      store.getState().advancePhase();
    }
    expect(store.getState().phase).toBe(GamePhase.BASE);
  });

  it("tracks game date starting at STARTYEAR", () => {
    const store = createGameStore();
    const date = store.getState().date;
    expect(date.year).toBe(2017);
    expect(date.month).toBe(1);
    expect(date.day).toBe(1);
  });

  it("advances day correctly", () => {
    const store = createGameStore();
    store.getState().advanceDay();
    expect(store.getState().date.day).toBe(2);
  });

  it("handles month rollover", () => {
    const store = createGameStore();
    // Advance to Feb 1
    for (let i = 0; i < 31; i++) {
      store.getState().advanceDay();
    }
    expect(store.getState().date.month).toBe(2);
    expect(store.getState().date.day).toBe(1);
  });

  it("handles year rollover", () => {
    const store = createGameStore();
    // Advance 365 days
    for (let i = 0; i < 365; i++) {
      store.getState().advanceDay();
    }
    expect(store.getState().date.year).toBe(2018);
  });

  it("supports game flags", () => {
    const store = createGameStore();
    expect(store.getState().gameFlag).toBe(GameFlag.NORMAL);
  });
});

describe("initGame", () => {
  it("should absorb GameInitResult into store", () => {
    const store = createGameStore(42);
    const result = initializeGame({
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
      slogan: "Test slogan",
      seed: 42,
    });

    store.getState().initGame(result);
    const state = store.getState();
    expect(state.worldGuid).toBe(result.world.guid);
    expect(state.founderGuid).toBe(result.founder.guid);
    expect(state.gameFlag).toBe(GameFlag.NORMAL);
    expect(state.tick).toBe(1);
    expect(state.registry.getByGuid(result.world.guid)).toBeDefined();
    expect(state.registry.getByGuid(result.founder.guid)).toBeDefined();
  });

  it("should set member activity and increment tick", () => {
    const store = createGameStore(42);
    const result = initializeGame({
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
      slogan: "Test",
      seed: 42,
    });
    store.getState().initGame(result);

    const founderGuid = result.founder.guid;
    store.getState().setMemberActivity(founderGuid, Activity.DONATIONS);

    const state = store.getState();
    expect(state.tick).toBe(2);
    const lib = state.registry
      .getByGuid(founderGuid)
      ?.getComponent<Liberal>("Liberal");
    expect(lib.activity).toBe(Activity.DONATIONS);
  });
});
