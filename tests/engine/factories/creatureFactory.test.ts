import { describe, it, expect, beforeEach } from "vitest";
import { createCreature } from "@/engine/factories/creatureFactory";
import { EntityRegistry } from "@/engine/ecs/entity";
import { GameRNG } from "@/engine/core/random";
import { Alignment, Attribute, EntityType, Skill } from "@/engine/types/enums";

describe("CreatureFactory", () => {
  let registry: EntityRegistry;
  let rng: GameRNG;

  beforeEach(() => {
    registry = new EntityRegistry();
    rng = new GameRNG(42);
  });

  it("creates a creature entity with all core components", () => {
    const cop = createCreature("COP", registry, rng);
    expect(cop.type).toBe(EntityType.CREATURE);
    expect(cop.def).toBe("COP");
    expect(cop.hasComponent("CreatureBase")).toBe(true);
    expect(cop.hasComponent("CreatureInfo")).toBe(true);
    expect(cop.hasComponent("Body")).toBe(true);
    expect(cop.hasComponent("Inventory")).toBe(true);
    expect(cop.hasComponent("Age")).toBe(true);
  });

  it("distributes attributes within valid ranges", () => {
    const cop = createCreature("COP", registry, rng);
    const base = cop.getComponent<any>("CreatureBase");
    for (const val of Object.values(base.attributes) as number[]) {
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(99);
    }
  });

  it("total attribute points approximate the definition", () => {
    const cop = createCreature("COP", registry, rng);
    const base = cop.getComponent<any>("CreatureBase");
    const total = Object.values(base.attributes).reduce(
      (sum: number, v) => sum + (v as number),
      0,
    );
    // Should be at least 7 (minimum 1 per attribute) + distributed points
    expect(total).toBeGreaterThanOrEqual(7);
  });

  it("assigns correct alignment from definition", () => {
    const cop = createCreature("COP", registry, rng);
    const info = cop.getComponent<any>("CreatureInfo");
    expect(info.alignment).toBe(Alignment.CONSERVATIVE);
  });

  it("generates a name", () => {
    const cop = createCreature("COP", registry, rng);
    const info = cop.getComponent<any>("CreatureInfo");
    expect(info.givenName).toBeTruthy();
    expect(info.surname).toBeTruthy();
  });

  it("sets creature flags from definition", () => {
    const cop = createCreature("COP", registry, rng);
    const info = cop.getComponent<any>("CreatureInfo");
    // flags stored as Set<string> matching JSON data
    expect(info.flags.has("POLICE")).toBe(true);
  });

  it("creates body with blood 100", () => {
    const cop = createCreature("COP", registry, rng);
    const body = cop.getComponent<any>("Body");
    expect(body.blood).toBe(100);
    expect(body.alive).toBe(true);
  });

  it("equips weapon from definition", () => {
    const cop = createCreature("COP", registry, rng);
    const inv = cop.getComponent<any>("Inventory");
    // COP should have at least natural weapon reference
    expect(inv.naturalWeapon).toBeDefined();
  });

  it("deterministic for same seed", () => {
    const cop1 = createCreature("COP", new EntityRegistry(), new GameRNG(123));
    const cop2 = createCreature("COP", new EntityRegistry(), new GameRNG(123));
    const info1 = cop1.getComponent<any>("CreatureInfo");
    const info2 = cop2.getComponent<any>("CreatureInfo");
    expect(info1.givenName).toBe(info2.givenName);
    expect(info1.surname).toBe(info2.surname);
  });

  it("supports name overrides for player character", () => {
    const founder = createCreature("FOUNDER", registry, rng, {
      givenName: "Alex",
      surname: "Smith",
    });
    const info = founder.getComponent<any>("CreatureInfo");
    expect(info.givenName).toBe("Alex");
    expect(info.surname).toBe("Smith");
  });

  it("throws for unknown creature ID", () => {
    expect(() => createCreature("NONEXISTENT", registry, rng)).toThrow();
  });

  it("sets skills from definition", () => {
    const judge = createCreature("JUDGE_CONSERVATIVE", registry, rng);
    const base = judge.getComponent<any>("CreatureBase");
    // Judge should have LAW skill > 0
    expect(base.skills[Skill.LAW]).toBeGreaterThan(0);
  });
});
