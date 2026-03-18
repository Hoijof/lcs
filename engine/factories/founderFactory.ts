import { GameRNG } from "@/engine/core/random";
import { EntityRegistry, type Entity } from "@/engine/ecs/entity";
import { createCreature } from "@/engine/factories/creatureFactory";
import { createWorld } from "@/engine/factories/worldFactory";
import {
  Activity,
  Alignment,
  GameFlag,
  LiberalStatus,
  RecruitType,
} from "@/engine/types/enums";
import { STARTYEAR } from "@/engine/types/constants";
import type { Liberal, LCSState, Squad } from "@/engine/types/interfaces";

export interface FounderConfig {
  givenName: string;
  surname: string;
  gender: string;
  classAttributes: Record<string, number>;
  classSkill: string;
  classSkillLevel: number;
  difficulty: GameFlag;
  slogan: string;
  seed?: number;
}

export interface GameInitResult {
  world: Entity;
  city: Entity;
  locations: Entity[];
  founder: Entity;
  registry: EntityRegistry;
  rng: GameRNG;
  gameFlag: GameFlag;
  seed: number;
}

export function initializeGame(config: FounderConfig): GameInitResult {
  const registry = new EntityRegistry();
  const rng = new GameRNG(config.seed ?? Date.now());
  const gameFlag = config.difficulty;

  // 1. Create world
  const { world, city, locations } = createWorld(registry, rng, gameFlag);

  // 2. Create founder from FOUNDER template with full overrides
  const skills: Record<string, number> = {};
  if (config.classSkill) {
    skills[config.classSkill] = config.classSkillLevel;
  }

  const founder = createCreature("FOUNDER", registry, rng, {
    givenName: config.givenName,
    surname: config.surname,
    alignment: Alignment.ELITE_LIBERAL,
    gender: config.gender,
    attributes: config.classAttributes,
    skills,
    juice: 0,
  });

  // 3. Find Homeless Shelter as starting base
  const shelter = locations.find((loc) => loc.def === "RESIDENTIAL_SHELTER");
  const homeBaseGuid = shelter?.guid ?? locations[0]?.guid ?? null;

  // 4. Attach Liberal component
  const liberal: Liberal = {
    status: LiberalStatus.ACTIVE,
    activity: Activity.NONE,
    squadGuid: null,
    homeBaseGuid,
    subordinates: [],
    leaderGuid: null,
    joinDate: { year: STARTYEAR, month: 1, day: 1 },
    recruitType: RecruitType.NORMAL,
    infiltration: 0,
    plannedDates: [],
    plannedMeetings: [],
  };
  founder.setComponent("Liberal", liberal);

  // 5. Create initial squad
  const squad: Squad = {
    name: "Liberal Crime Squad",
    members: [founder.guid],
    homeBase: homeBaseGuid,
    target: null,
  };

  // 6. Update LCS state (stored under "LCS" by worldFactory)
  const lcs = world.getComponent<LCSState>("LCS");
  lcs.founderGuid = founder.guid;
  lcs.slogan = config.slogan;
  lcs.squads = [squad];
  lcs.activeSquadIndex = 0;
  lcs.money = 200;

  return {
    world,
    city,
    locations,
    founder,
    registry,
    rng,
    gameFlag,
    seed: config.seed ?? 0,
  };
}
