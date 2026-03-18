import { beforeEach, describe, expect, it } from "vitest";
import { GameRNG } from "@/engine/core/random";
import { EntityRegistry } from "@/engine/ecs/entity";
import { createCreature } from "@/engine/factories/creatureFactory";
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

  describe("founder overrides", () => {
    it("should use provided attributes instead of random distribution", () => {
      const founder = createCreature("FOUNDER", registry, rng, {
        attributes: {
          HEART: 8,
          WISDOM: 2,
          HEALTH: 5,
          STRENGTH: 4,
          AGILITY: 5,
          INTELLIGENCE: 6,
          CHARISMA: 10,
        },
      });
      const base = founder.getComponent<any>("CreatureBase");
      expect(base.attributes[Attribute.HEART]).toBe(8);
      expect(base.attributes[Attribute.WISDOM]).toBe(2);
      expect(base.attributes[Attribute.HEALTH]).toBe(5);
      expect(base.attributes[Attribute.STRENGTH]).toBe(4);
      expect(base.attributes[Attribute.AGILITY]).toBe(5);
      expect(base.attributes[Attribute.INTELLIGENCE]).toBe(6);
      expect(base.attributes[Attribute.CHARISMA]).toBe(10);
    });

    it("should use provided skills override", () => {
      const founder = createCreature("FOUNDER", registry, rng, {
        skills: { PERSUASION: 4 },
      });
      const base = founder.getComponent<any>("CreatureBase");
      expect(base.skills[Skill.PERSUASION]).toBe(4);
      // Definition skills should NOT be applied — only overrides used
      expect(base.skills[Skill.STREET_SENSE]).toBe(0);
    });

    it("should use provided juice override", () => {
      const founder = createCreature("FOUNDER", registry, rng, {
        juice: 10,
      });
      const base = founder.getComponent<any>("CreatureBase");
      expect(base.juice).toBe(10);
    });

    it("should use provided gender override", () => {
      const founder = createCreature("FOUNDER", registry, rng, {
        gender: "FEMALE",
      });
      const info = founder.getComponent<any>("CreatureInfo");
      expect(info.genderLiberal).toBe("FEMALE");
      expect(info.genderConservative).toBe("FEMALE");
    });
  });
});
