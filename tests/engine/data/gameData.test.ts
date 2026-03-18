import { describe, expect, it } from "vitest";
import { GameData } from "@/engine/data/gameData";

describe("GameData", () => {
  it("loads creature definitions", () => {
    expect(GameData.getCreatureDef("COP")).toBeDefined();
    expect(GameData.getCreatureDef("COP")?.typeName).toBe("Police Officer");
  });

  it("loads item definitions", () => {
    expect(GameData.getItemDef("WEAPON_REVOLVER_38")).toBeDefined();
    expect(GameData.getItemDef("ARMOR_CLOTHES")).toBeDefined();
  });

  it("loads attack definitions", () => {
    expect(GameData.getAttackDef("UNARMED")).toBeDefined();
    expect(GameData.getAttackDef("UNARMED")?.skill).toBe("MARTIAL_ARTS");
  });

  it("loads location definitions", () => {
    expect(GameData.getLocationDef("RESIDENTIAL_SHELTER")).toBeDefined();
  });

  it("loads law definitions", () => {
    expect(GameData.getLawDef("POLICE")).toBeDefined();
    expect(GameData.getLawDef("POLICE")?.view).toBeDefined();
  });

  it("loads body definitions", () => {
    expect(GameData.getOrganDef("HEART")).toBeDefined();
    expect(GameData.getBodyPartDef("HUMAN_TORSO")).toBeDefined();
    expect(GameData.getSpeciesDef("HUMAN")).toBeDefined();
  });

  it("loads name lists", () => {
    const names = GameData.getNames();
    expect(names.firstNamesMale.length).toBeGreaterThan(0);
    expect(names.surnames.length).toBeGreaterThan(0);
  });

  it("loads nation data", () => {
    const nation = GameData.getNation();
    expect(nation.states.length).toBe(51);
  });

  it("returns undefined for unknown IDs", () => {
    expect(GameData.getCreatureDef("NONEXISTENT")).toBeUndefined();
    expect(GameData.getItemDef("NONEXISTENT")).toBeUndefined();
  });

  it("getAllCreatureDefs returns all entries", () => {
    const all = GameData.getAllCreatureDefs();
    expect(Object.keys(all).length).toBeGreaterThanOrEqual(100);
  });

  it("getAllItemDefs returns all entries", () => {
    const all = GameData.getAllItemDefs();
    expect(Object.keys(all).length).toBeGreaterThanOrEqual(100);
  });
});
