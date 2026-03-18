import type { GameRNG } from "@/engine/core/random";
import { GameData } from "@/engine/data/gameData";
import type { Entity, EntityRegistry } from "@/engine/ecs/entity";
import {
  Alignment,
  EntityType,
  type GameFlag,
  Investment,
  LawType,
  ResponseType,
  SiegeEscalation,
  ViewType,
} from "@/engine/types/enums";
import type {
  CityState,
  Government,
  LCSState,
  LootEntry,
  NationState,
  PublicState,
  SafeHouseState,
  SiteBase,
  TroubleSpot,
} from "@/engine/types/interfaces";

// String-to-enum mappings for data loaded from JSON
const RESPONSE_TYPE_MAP: Record<string, ResponseType> = {
  POLICE: ResponseType.POLICE,
  MERC: ResponseType.MERC,
  AGENT: ResponseType.AGENT,
  REDNECK: ResponseType.REDNECK,
  ARMY: ResponseType.ARMY,
  GANG: ResponseType.GANG,
  FIREMEN: ResponseType.FIREMEN,
  CCS: ResponseType.CCS,
};

export function createWorld(
  registry: EntityRegistry,
  _rng: GameRNG,
  _gameFlag: GameFlag,
): { world: Entity; city: Entity; locations: Entity[] } {
  const nation = GameData.getNation();

  // --- World Entity ---
  const world = registry.createEntity(EntityType.WORLD, "USA");
  registry.persist(world);

  // Government — all laws start MODERATE
  const laws = {} as Record<number, Alignment>;
  for (const key of Object.values(LawType)) {
    if (typeof key === "number") {
      laws[key] = Alignment.MODERATE;
    }
  }

  const gov: Government = {
    presidentGuid: null,
    vpGuid: null,
    secretaryOfStateGuid: null,
    attorneyGeneralGuid: null,
    supremeCourt: Array(9).fill(Alignment.MODERATE),
    senate: Array(100).fill(Alignment.MODERATE),
    house: Array(435).fill(Alignment.MODERATE),
    laws: laws as Record<LawType, Alignment>,
  };
  world.setComponent("Government", gov);

  // Public Opinion — all issues start at 50 (neutral)
  const publicOpinion = {} as Record<number, number>;
  const publicInterest = {} as Record<number, number>;
  const backgroundInfluence = {} as Record<number, number>;
  for (const key of Object.values(ViewType)) {
    if (typeof key === "number") {
      publicOpinion[key] = 50;
      publicInterest[key] = 0;
      backgroundInfluence[key] = 0;
    }
  }

  const pub: PublicState = {
    publicOpinion: publicOpinion as Record<ViewType, number>,
    publicInterest: publicInterest as Record<ViewType, number>,
    backgroundInfluence: backgroundInfluence as Record<ViewType, number>,
    publicMood: 50,
  };
  world.setComponent("Public", pub);

  // LCS Organization
  const lcs: LCSState = {
    money: 200,
    slogan: "We need a slogan!",
    founderGuid: null,
    squads: [],
    activeSquadIndex: -1,
    martyrs: [],
    offendedAmRadio: false,
    offendedCableNews: false,
    offendedFiremen: false,
    offendedCIA: false,
    offendedCorps: false,
  };
  world.setComponent("LCS", lcs);

  // Nation
  const nationState: NationState = {
    name: nation.name ?? "United States of America",
    capital: nation.capital ?? "Washington D.C.",
    cities: [],
  };
  world.setComponent("Nation", nationState);

  // --- City Entity ---
  const cityDef = nation.cities?.[0];
  const city = registry.createEntity(EntityType.CITY, cityDef?.idName ?? "DC");
  registry.persist(city);

  const locations: Entity[] = [];
  const districts: {
    name: string;
    locations: number[];
    needVehicle: boolean;
  }[] = [];

  if (cityDef?.districts) {
    for (const districtDef of cityDef.districts) {
      const districtLocGuids: number[] = [];

      for (const siteId of districtDef.sites ?? []) {
        const locDef = GameData.getLocationDef(siteId);
        if (!locDef) continue;

        const locEntity = registry.createEntity(EntityType.LOCATION, siteId);
        registry.persist(locEntity);

        // SiteBase — always attached
        const firstName = locDef.names?.[0];
        const siteBase: SiteBase = {
          name: firstName?.name ?? siteId,
          shortName: (firstName as any)?.shortName ?? firstName?.name ?? siteId,
          hidden: !!locDef.hidden,
          cityGuid: city.guid,
          districtName: districtDef.name,
        };
        locEntity.setComponent("SiteBase", siteBase);

        // TroubleSpot — if def.trouble exists
        if (locDef.trouble) {
          const t = locDef.trouble;

          // Flatten loot table: each entry in JSON can have an `items` array
          // (multiple item choices at same weight bucket), or a single `item` field.
          const lootTable: LootEntry[] = [];
          for (const lootEntry of t.loot ?? []) {
            const entry = lootEntry as any;
            if (Array.isArray(entry.items)) {
              for (const subItem of entry.items) {
                lootTable.push({
                  item: subItem.item,
                  weight: entry.weight,
                  condition: subItem.condition,
                });
              }
            } else if (entry.item) {
              lootTable.push({
                item: entry.item,
                weight: entry.weight,
                condition: entry.condition,
              });
            }
          }

          const trouble: TroubleSpot = {
            mapGenerator: t.map,
            encounterTable: (t.encounters ?? []).map((e: any) => ({
              type: e.type,
              weight: e.weight,
              condition: e.condition,
            })),
            lootTable,
            views: (t.views ?? []) as unknown as ViewType[],
            newsHeader: t.newsHeader ?? "",
            disguises: (t.disguises ?? []).map((d: any) =>
              typeof d === "string" ? d : d.armor,
            ),
            responseType:
              RESPONSE_TYPE_MAP[t.responseType ?? "POLICE"] ??
              ResponseType.POLICE,
            flags: new Set(t.flags ?? []),
            highSecurity: (t.flags ?? []).includes("HIGH_SECURITY"),
          };
          locEntity.setComponent("TroubleSpot", trouble);
        }

        // SafeHouse — if def.base exists
        if (locDef.base) {
          const b = locDef.base;
          const safeHouse: SafeHouseState = {
            rentPrice: b.rentPrice ?? 0,
            secrecy: b.secrecy ?? 0,
            heat: 0,
            investment: Investment.NONE,
            underSiege: false,
            siegeEscalation: SiegeEscalation.POLICE,
            timeUntilLocated: -1,
            food: 0,
            flags: new Set(b.flags ?? []),
          };
          locEntity.setComponent("SafeHouse", safeHouse);
        }

        // Shop — if def.shop exists
        if (locDef.shop) {
          locEntity.setComponent("Shop", locDef.shop);
        }

        locations.push(locEntity);
        districtLocGuids.push(locEntity.guid);
      }

      districts.push({
        name: districtDef.name,
        locations: districtLocGuids,
        needVehicle: (districtDef.flags ?? []).includes("NEED_VEHICLE"),
      });
    }
  }

  const cityState: CityState = {
    name: cityDef?.name ?? "Washington D.C.",
    districts,
  };
  city.setComponent("City", cityState);
  nationState.cities.push(city.guid);

  return { world, city, locations };
}
