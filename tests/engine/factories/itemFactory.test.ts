import { describe, it, expect, beforeEach } from "vitest";
import { createItem } from "@/engine/factories/itemFactory";
import { EntityRegistry } from "@/engine/ecs/entity";
import { EntityType } from "@/engine/types/enums";

describe("ItemFactory", () => {
  let registry: EntityRegistry;

  beforeEach(() => {
    registry = new EntityRegistry();
  });

  it("creates a weapon entity", () => {
    const revolver = createItem("WEAPON_REVOLVER_38", registry);
    expect(revolver.type).toBe(EntityType.ITEM);
    expect(revolver.def).toBe("WEAPON_REVOLVER_38");
    expect(revolver.hasComponent("Weapon")).toBe(true);
  });

  it("creates an armor entity", () => {
    const clothes = createItem("ARMOR_CLOTHES", registry);
    expect(clothes.hasComponent("Armor")).toBe(true);
  });

  it("creates a clip entity", () => {
    const clip = createItem("CLIP_38", registry);
    expect(clip.hasComponent("Clip")).toBe(true);
    const clipData = clip.getComponent<any>("Clip");
    expect(clipData.ammo).toBeGreaterThan(0);
  });

  it("weapon has attack references", () => {
    const revolver = createItem("WEAPON_REVOLVER_38", registry);
    const weapon = revolver.getComponent<any>("Weapon");
    expect(weapon.attacks.length).toBeGreaterThan(0);
  });

  it("armor has body coverage and protection", () => {
    const clothes = createItem("ARMOR_CLOTHES", registry);
    const armor = clothes.getComponent<any>("Armor");
    expect(armor.bodyCovering.length).toBeGreaterThan(0);
  });

  it("items that are both weapon and loot get both components", () => {
    // .38 Revolver has both weapon and loot tags in XML
    const revolver = createItem("WEAPON_REVOLVER_38", registry);
    expect(revolver.hasComponent("Weapon")).toBe(true);
    expect(revolver.hasComponent("Loot")).toBe(true);
  });

  it("registers entity in registry", () => {
    const item = createItem("WEAPON_REVOLVER_38", registry);
    expect(registry.getByGuid(item.guid)).toBe(item);
  });

  it("throws for unknown item ID", () => {
    expect(() => createItem("NONEXISTENT_ITEM", registry)).toThrow();
  });
});
