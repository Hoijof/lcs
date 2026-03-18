import { beforeEach, describe, expect, it } from "vitest";
import { GameRNG } from "@/engine/core/random";
import { EntityRegistry } from "@/engine/ecs/entity";
import { createWorld } from "@/engine/factories/worldFactory";
import { EntityType, GameFlag } from "@/engine/types/enums";

describe("WorldFactory", () => {
  let registry: EntityRegistry;
  let rng: GameRNG;

  beforeEach(() => {
    registry = new EntityRegistry();
    rng = new GameRNG(42);
  });

  it("creates a world entity", () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL);
    expect(world.type).toBe(EntityType.WORLD);
  });

  it("creates a city entity", () => {
    const { city } = createWorld(registry, rng, GameFlag.NORMAL);
    expect(city.type).toBe(EntityType.CITY);
    expect(city.hasComponent("City")).toBe(true);
  });

  it("city has districts", () => {
    const { city } = createWorld(registry, rng, GameFlag.NORMAL);
    const cityData = city.getComponent<any>("City");
    expect(cityData.districts.length).toBeGreaterThan(0);
  });

  it("creates location entities", () => {
    const { locations } = createWorld(registry, rng, GameFlag.NORMAL);
    expect(locations.length).toBeGreaterThanOrEqual(5);
    for (const loc of locations) {
      expect(loc.type).toBe(EntityType.LOCATION);
      expect(loc.hasComponent("SiteBase")).toBe(true);
    }
  });

  it("has homeless shelter as starting base", () => {
    const { locations } = createWorld(registry, rng, GameFlag.NORMAL);
    const shelter = locations.find((l) => l.def === "RESIDENTIAL_SHELTER");
    expect(shelter).toBeDefined();
  });

  it("initializes government with all 23 laws", () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL);
    const gov = world.getComponent<any>("Government");
    expect(Object.keys(gov.laws).length).toBe(23);
  });

  it("initializes public opinion", () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL);
    const pub = world.getComponent<any>("Public");
    expect(pub.publicOpinion).toBeDefined();
    expect(pub.publicMood).toBeDefined();
  });

  it("initializes LCS organization", () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL);
    const lcs = world.getComponent<any>("LCS");
    expect(lcs.money).toBe(200);
    expect(lcs.squads).toEqual([]);
  });

  it("deterministic for same seed", () => {
    const result1 = createWorld(
      new EntityRegistry(),
      new GameRNG(42),
      GameFlag.NORMAL,
    );
    const result2 = createWorld(
      new EntityRegistry(),
      new GameRNG(42),
      GameFlag.NORMAL,
    );
    const lcs1 = result1.world.getComponent<any>("LCS");
    const lcs2 = result2.world.getComponent<any>("LCS");
    expect(lcs1.slogan).toBe(lcs2.slogan);
  });
});
