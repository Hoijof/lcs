import { describe, it, expect, beforeEach } from "vitest";
import {
  createGameStore,
  type GameState,
} from "@/engine/core/masterController";
import { initializeGame } from "@/engine/factories/founderFactory";
import { GameFlag, Activity } from "@/engine/types/enums";
import {
  selectLCS,
  selectFounder,
  selectFounderInfo,
  selectActiveSquad,
  selectSquadMembers,
  selectDateString,
  selectHomeBase,
} from "@/engine/core/gameSelectors";

describe("gameSelectors", () => {
  let state: GameState;

  beforeEach(() => {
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
    state = store.getState();
  });

  it("selectLCS should return LCS state", () => {
    const lcs = selectLCS(state);
    expect(lcs).toBeDefined();
    expect(lcs!.money).toBe(200);
    expect(lcs!.slogan).toBe("Test slogan");
  });

  it("selectFounderInfo should return founder name", () => {
    const info = selectFounderInfo(state);
    expect(info).toBeDefined();
    expect(info!.givenName).toBe("Max");
    expect(info!.surname).toBe("Power");
  });

  it("selectActiveSquad should return current squad", () => {
    const squad = selectActiveSquad(state);
    expect(squad).toBeDefined();
    expect(squad!.name).toBe("Liberal Crime Squad");
    expect(squad!.members.length).toBe(1);
  });

  it("selectSquadMembers should return member details", () => {
    const members = selectSquadMembers(state);
    expect(members.length).toBe(1);
    expect(members[0].name).toBe("Max Power");
    expect(members[0].activity).toBe(Activity.NONE);
  });

  it("selectDateString should format the date", () => {
    const dateStr = selectDateString(state);
    expect(dateStr).toBe("January 1, 2017");
  });

  it("selectHomeBase should return base name", () => {
    const baseName = selectHomeBase(state);
    expect(baseName).toBeDefined();
    expect(typeof baseName).toBe("string");
  });
});
