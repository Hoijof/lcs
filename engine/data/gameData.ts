import attacksData from "@/data/attacks.json";
import baseData from "@/data/base.json";
import bodiesData from "@/data/bodies.json";
import creaturesData from "@/data/creatures.json";
import itemsData from "@/data/items.json";
import lawsData from "@/data/laws.json";
import locationGenData from "@/data/locationGen.json";
import locationsData from "@/data/locations.json";
import mapSpecialsData from "@/data/mapSpecials.json";
import namesData from "@/data/names.json";
import nationData from "@/data/nation.json";
import newsData from "@/data/news.json";
import portraitsData from "@/data/portraits.json";
import type {
  AttackDef,
  BodyPartDef,
  CreatureDef,
  CrimeDef,
  ItemDef,
  LawDef,
  LocationDef,
  OrganDef,
  SpeciesDef,
} from "@/engine/types/interfaces";

const creatures = creaturesData as unknown as Record<string, CreatureDef>;
const items = itemsData as unknown as Record<string, ItemDef>;
const attacks = attacksData as unknown as Record<string, AttackDef>;
const locations = locationsData as unknown as Record<string, LocationDef>;

export const GameData = {
  // Creature
  getCreatureDef(id: string): CreatureDef | undefined {
    return creatures[id];
  },
  getAllCreatureDefs(): Record<string, CreatureDef> {
    return creatures;
  },

  // Item
  getItemDef(id: string): ItemDef | undefined {
    return items[id];
  },
  getAllItemDefs(): Record<string, ItemDef> {
    return items;
  },

  // Attack
  getAttackDef(id: string): AttackDef | undefined {
    return attacks[id];
  },
  getAllAttackDefs(): Record<string, AttackDef> {
    return attacks;
  },

  // Location
  getLocationDef(id: string): LocationDef | undefined {
    return locations[id];
  },
  getAllLocationDefs(): Record<string, LocationDef> {
    return locations;
  },

  // Law
  getLawDef(id: string): LawDef | undefined {
    return (lawsData as any).laws[id];
  },
  getAllLawDefs(): Record<string, LawDef> {
    return (lawsData as any).laws;
  },
  getCrimeDef(id: string): CrimeDef | undefined {
    return (lawsData as any).crimes[id];
  },
  getAllCrimeDefs(): Record<string, CrimeDef> {
    return (lawsData as any).crimes;
  },

  // Body
  getOrganDef(id: string): OrganDef | undefined {
    return (bodiesData as any).organs[id];
  },
  getAllOrganDefs(): Record<string, OrganDef> {
    return (bodiesData as any).organs;
  },
  getBodyPartDef(id: string): BodyPartDef | undefined {
    return (bodiesData as any).bodyParts[id];
  },
  getAllBodyPartDefs(): Record<string, BodyPartDef> {
    return (bodiesData as any).bodyParts;
  },
  getSpeciesDef(id: string): SpeciesDef | undefined {
    return (bodiesData as any).species[id];
  },
  getAllSpeciesDefs(): Record<string, SpeciesDef> {
    return (bodiesData as any).species;
  },

  // Names
  getNames(): {
    firstNamesMale: string[];
    firstNamesFemale: string[];
    firstNamesNeutral: string[];
    surnames: string[];
  } {
    return namesData as {
      firstNamesMale: string[];
      firstNamesFemale: string[];
      firstNamesNeutral: string[];
      surnames: string[];
    };
  },

  // Nation
  getNation() {
    return nationData as any;
  },

  // Other data
  getNewsData() {
    return newsData;
  },
  getBaseData() {
    return baseData;
  },
  getLocationGenData() {
    return locationGenData;
  },
  getPortraitData() {
    return portraitsData;
  },
  getMapSpecialData() {
    return mapSpecialsData;
  },
};
