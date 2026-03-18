import type {
  Activity,
  Alignment,
  CrimeType,
  FireState,
  FloorType,
  GraffitiType,
  InterrogationTactic,
  Investment,
  LawType,
  LiberalStatus,
  RecruitType,
  ResponseType,
  SiegeEscalation,
  TileSpecialType,
  ViewType,
} from "./enums";

// ============================================================
// Game State
// ============================================================

export interface GameDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

// ============================================================
// Creature Components
// ============================================================

export interface CreatureInfo {
  givenName: string;
  surname: string;
  alias: string;
  typeName: string;
  encounterName: string;
  alignment: Alignment;
  genderLiberal: string;
  genderConservative: string;
  flags: Set<string>;
  workLocation: number | null; // Entity GUID
}

export interface Liberal {
  status: LiberalStatus;
  activity: Activity;
  squadGuid: number | null;
  homeBaseGuid: number | null;
  subordinates: number[]; // Entity GUIDs
  leaderGuid: number | null;
  joinDate: GameDate;
  recruitType: RecruitType;
  infiltration: number; // 0-100
  plannedDates: number[];
  plannedMeetings: number[];
}

export interface CriminalRecord {
  crimesWanted: Map<CrimeType, number>;
  crimesPunished: Map<CrimeType, number>;
  crimesAcquitted: Map<CrimeType, number>;
  heat: number;
}

export interface Dating {
  partnerGuid: number | null;
  loverCount: number;
}

export interface Hostage {
  timeInCaptivity: number;
  tactics: InterrogationTactic;
}

export interface Inventory {
  equippedWeapon: number | null; // Entity GUID
  equippedArmor: number | null;
  equippedVehicle: number | null;
  clips: number[]; // Entity GUIDs
  naturalWeapon: string;
  naturalArmor: string;
}

export interface Age {
  birthDate: GameDate;
  currentAge: number;
}

// ============================================================
// Item Components
// ============================================================

export interface Weapon {
  legality: number; // -3 to 2
  size: number;
  bashStrengthMod: number;
  defaultClip: string | null;
  attacks: string[]; // Attack def IDs
  flags: Set<string>;
}

export interface Armor {
  makeDifficulty: number;
  makePrice: number;
  stealthValue: number;
  professionalism: number;
  concealWeaponSize: number;
  qualityLevels: number;
  durability: number;
  quality: number; // current quality
  bodyCovering: string[];
  protection: Record<string, number>;
  flags: Set<string>;
}

export interface Clip {
  ammoType: string;
  ammo: number;
  maxAmmo: number;
  legality: number;
}

export interface Loot {
  fenceValue: number;
  flags: Set<string>;
  evidence?: {
    affectedIssues: ViewType[];
    description: string;
  };
}

export interface Vehicle {
  yearStart: number;
  yearEnd: number;
  color: string;
  driveBonus: number;
  dodgeBonus: number;
  attackBonus: number;
  armorLow: number;
  armorHigh: number;
  armorMidpoint: number;
  stealDifficulty: number;
  stealJuice: number;
  stealHeat: number;
  senseAlarmChance: number;
  touchAlarmChance: number;
}

// ============================================================
// Location Components
// ============================================================

export interface SiteBase {
  name: string;
  shortName: string;
  hidden: boolean;
  cityGuid: number | null;
  districtName: string;
}

export interface TroubleSpot {
  mapGenerator: string;
  encounterTable: EncounterEntry[];
  lootTable: LootEntry[];
  views: ViewType[];
  newsHeader: string;
  disguises: string[];
  responseType: ResponseType;
  flags: Set<string>;
  highSecurity: boolean;
}

export interface EncounterEntry {
  type: string; // Creature def ID
  weight: number;
  condition?: string;
}

export interface LootEntry {
  item: string; // Item def ID
  weight: number;
  condition?: string;
}

export interface SafeHouseState {
  rentPrice: number;
  secrecy: number;
  heat: number;
  investment: Investment;
  underSiege: boolean;
  siegeEscalation: SiegeEscalation;
  timeUntilLocated: number;
  food: number;
  flags: Set<string>;
}

export interface TileData {
  x: number;
  y: number;
  mapped: boolean;
  restricted: boolean;
  trapped: boolean;
  cash: number;
  loot: number[]; // Entity GUIDs
  fireState: FireState;
  graffitiType: GraffitiType;
  bloodTrails: boolean[];
  bloodBlast: boolean;
  someoneDiedHere: boolean;
  // Sub-components (at most one of these)
  floor?: { type: FloorType };
  wall?: { metal: boolean };
  door?: { locked: boolean; open: boolean; alarmed: boolean };
  special?: { type: TileSpecialType; used: boolean };
}

// ============================================================
// World Components
// ============================================================

export interface Squad {
  name: string;
  members: number[]; // Entity GUIDs
  homeBase: number | null;
  target: number | null;
}

export interface LCSState {
  money: number;
  slogan: string;
  founderGuid: number | null;
  squads: Squad[];
  activeSquadIndex: number;
  martyrs: number[];
  offendedAmRadio: boolean;
  offendedCableNews: boolean;
  offendedFiremen: boolean;
  offendedCIA: boolean;
  offendedCorps: boolean;
}

export interface Government {
  presidentGuid: number | null;
  vpGuid: number | null;
  secretaryOfStateGuid: number | null;
  attorneyGeneralGuid: number | null;
  supremeCourt: Alignment[];
  senate: Alignment[];
  house: Alignment[];
  laws: Record<LawType, Alignment>;
}

export interface PublicState {
  publicOpinion: Record<ViewType, number>;
  publicInterest: Record<ViewType, number>;
  backgroundInfluence: Record<ViewType, number>;
  publicMood: number;
}

export interface NewsStory {
  type: string;
  claimed: boolean;
  positive: boolean;
  politicsLevel: number;
  violenceLevel: number;
  subjectGuid?: number;
  locationGuid?: number;
  crimes: Map<string, number>;
  priority: number;
  page: number;
  headline: string;
  text: string;
  siegeType?: string;
}

export interface NationState {
  name: string;
  capital: string;
  cities: number[]; // Entity GUIDs
}

export interface CityState {
  name: string;
  districts: District[];
}

export interface District {
  name: string;
  locations: number[]; // Entity GUIDs
  needVehicle: boolean;
}

// ============================================================
// Data Definitions (JSON schemas)
// ============================================================

export interface CreatureDef {
  typeName: string;
  encounterNames: string[];
  alignment: string;
  gender: string;
  age: string;
  species: string;
  money: [number, number];
  attributePoints: number | [number, number];
  attributes: Record<string, [number, number]>;
  skills: Record<string, number>;
  weapons: WeaponLoadout[];
  armor: string | null;
  flags: string[];
  stealthDifficulty: string;
  disguiseDifficulty: string;
  juice?: [number, number];
  infiltration?: [number, number];
  workLocations?: string[];
  transChance?: number;
  portrait?: { flags: string[] };
  sleeper?: SleeperDef;
}

export interface WeaponLoadout {
  type: string;
  clipType?: string;
  ammoCount?: number;
  condition?: string;
  weight?: number;
}

export interface SleeperDef {
  power: number;
  embezzle: number;
  views: string[];
  bonusSkills?: string[];
  snoopLoot?: { item: string; condition?: string }[];
}

export interface ItemDef {
  name: string;
  shortName: string;
  icon?: string;
  weapon?: WeaponDef;
  armor?: ArmorDef;
  clip?: ClipDef;
  vehicle?: VehicleDef;
  loot?: LootDef;
}

export interface WeaponDef {
  legality: number;
  size: number;
  bashStrengthMod: number;
  defaultClip?: string;
  attacks: string[];
  flags: string[];
}

export interface ArmorDef {
  makeDifficulty: number;
  makePrice: number;
  stealthValue: number;
  professionalism: number;
  concealWeaponSize: number;
  qualityLevels: number;
  durability: number;
  bodyCovering: string[];
  protection: Record<string, number>;
  flags: string[];
  appropriateWeapons?: string[];
  interrogation?: {
    basePower: number;
    assaultBonus: number;
    drugBonus: number;
  };
}

export interface ClipDef {
  ammoType: string;
  ammo: number;
  legality: number;
}

export interface VehicleDef {
  year: [number, number];
  colors: string[];
  driveBonus: number;
  dodgeBonus: number;
  attackBonus: number;
  armor: [number, number, number]; // low, high, midpoint
  stealing: {
    difficulty: number;
    juice: number;
    heat: number;
    senseAlarm: number;
    touchAlarm: number;
  };
}

export interface LootDef {
  fenceValue: number;
  flags: string[];
  evidence?: {
    affectedIssues: string[];
    description: string;
  };
}

export interface LocationDef {
  names: { name: string; condition?: string }[];
  hidden?: string;
  base?: {
    rentPrice: number;
    secrecy: number;
    flags: string[];
  };
  trouble?: {
    map: string;
    views: string[];
    newsHeader: string;
    disguises: { armor: string; condition?: string }[];
    flags: string[];
    loot: { item: string; weight: number; condition?: string }[];
    responseType: string;
    encounters: {
      type: string;
      weight: number;
      condition?: string;
    }[];
  };
  shop?: {
    flags: string[];
    departments: {
      name: string;
      items: { idName: string; name: string; price: number }[];
    }[];
  };
}

export interface AttackDef {
  attackDescription: string;
  hitDescription: string;
  hitPunctuation?: string;
  skill: string;
  ammoType?: string;
  accuracyBonus: number;
  numberAttacks: number;
  successiveAttacksDifficulty?: number;
  strengthMin: number;
  strengthMax: number;
  fixedDamage: number;
  randomDamage: number;
  noDamageReductionForLimbsChance?: number;
  severType: string;
  armorPiercing: number;
  damageType: string;
  fireChance: number;
  critical?: {
    chance: number;
    hitsRequired: number;
    fixedDamage?: number;
    randomDamage?: number;
    severType?: string;
  };
  flags: string[];
}

export interface LawDef {
  name: string;
  view: string;
  descriptions?: Record<string, string>;
  electionText?: Record<string, string>;
  issuesTalk?: Record<string, string>;
}

export interface CrimeDef {
  name: string;
  severity: number;
  degree: string;
  deathSentence?: boolean;
  lifeSentence?: number;
  sentence?: [number, number];
  condition?: string;
}

export interface BodyPartDef {
  name: string;
  sneakName?: string;
  armorName?: string;
  size: number;
  severAmount: number;
  armorCoverage: string;
  organs: { id: string; count: number; prefix?: string }[];
  flags: string[];
}

export interface OrganDef {
  name: string;
  pluralName?: string;
  damagedAdjective?: string;
  damageVerbs?: Record<string, string>;
  bleed: number;
  maxHealth: number;
  fightPenalty: number;
  clinicTime: number;
  healDifficulty: number;
  damageRequired: string;
  attributes?: string[];
  flags: string[];
}

export interface SpeciesDef {
  name: string;
  oldAge: number;
  naturalWeapons: string[];
  naturalArmors: string[];
  images?: string[];
  parts: { id: string; location: string; count: number }[];
}
