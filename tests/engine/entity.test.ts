import { beforeEach, describe, expect, it } from "vitest";
import { EntityRegistry } from "@/engine/ecs/entity";
import { EntityType } from "@/engine/types/enums";

describe("Entity", () => {
  let registry: EntityRegistry;

  beforeEach(() => {
    registry = new EntityRegistry();
  });

  it("creates entity with unique GUID", () => {
    const e1 = registry.createEntity(EntityType.CREATURE, "COP");
    const e2 = registry.createEntity(EntityType.CREATURE, "THUG");
    expect(e1.guid).not.toBe(e2.guid);
  });

  it("attaches and retrieves components", () => {
    const entity = registry.createEntity(EntityType.CREATURE, "COP");
    const component = { type: "CreatureBase", health: 100 };
    entity.setComponent("CreatureBase", component);
    expect(entity.getComponent("CreatureBase")).toBe(component);
    expect(entity.hasComponent("CreatureBase")).toBe(true);
  });

  it("removes components", () => {
    const entity = registry.createEntity(EntityType.CREATURE, "COP");
    entity.setComponent("CreatureBase", { type: "CreatureBase" });
    entity.removeComponent("CreatureBase");
    expect(entity.hasComponent("CreatureBase")).toBe(false);
  });

  it("registry tracks persistent entities", () => {
    const entity = registry.createEntity(EntityType.CREATURE, "COP");
    registry.persist(entity);
    expect(registry.getPersistent()).toContain(entity);
    registry.depersist(entity);
    expect(registry.getPersistent()).not.toContain(entity);
  });

  it("registry finds entities by type", () => {
    registry.createEntity(EntityType.CREATURE, "COP");
    registry.createEntity(EntityType.ITEM, "WEAPON_KNIFE");
    registry.createEntity(EntityType.CREATURE, "THUG");
    const creatures = registry.getByType(EntityType.CREATURE);
    expect(creatures).toHaveLength(2);
  });

  it("registry looks up entity by GUID", () => {
    const entity = registry.createEntity(EntityType.CREATURE, "COP");
    expect(registry.getByGuid(entity.guid)).toBe(entity);
    expect(registry.getByGuid(999999)).toBeUndefined();
  });
});
