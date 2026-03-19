import { createStore } from "zustand/vanilla";
import { ActionQueue } from "@/engine/core/actionQueue";
import { GameRNG } from "@/engine/core/random";
import { EntityRegistry } from "@/engine/ecs/entity";
import type { GameInitResult } from "@/engine/factories/founderFactory";
import { STARTYEAR } from "@/engine/types/constants";
import { type Activity, GameFlag, GamePhase } from "@/engine/types/enums";
import type { GameDate, Liberal } from "@/engine/types/interfaces";

const PHASE_ORDER = [
  GamePhase.BASE,
  GamePhase.TROUBLE,
  GamePhase.ACTIVITY,
  GamePhase.POST_ACTIVITY,
  GamePhase.CCS,
  GamePhase.ELECTIONS,
  GamePhase.ADVANCE_DAY,
  GamePhase.NEWS,
  GamePhase.DAILY_CLEANUP,
];

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(month: number, year: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return DAYS_IN_MONTH[month - 1];
}

export interface GameState {
  phase: GamePhase;
  date: GameDate;
  gameFlag: GameFlag;
  registry: EntityRegistry;
  actionQueue: ActionQueue;
  rng: GameRNG;
  worldGuid: number | null;
  founderGuid: number | null;
  tick: number;

  // Actions
  advancePhase: () => void;
  advanceDay: () => void;
  setPhase: (phase: GamePhase) => void;
  setGameFlag: (flag: GameFlag) => void;
  initGame: (result: GameInitResult) => void;
  setMemberActivity: (guid: number, activity: Activity) => void;
}

export function createGameStore(seed = 42) {
  return createStore<GameState>((set, get) => ({
    phase: GamePhase.BASE,
    date: { year: STARTYEAR, month: 1, day: 1 },
    gameFlag: GameFlag.NORMAL,
    registry: new EntityRegistry(),
    actionQueue: new ActionQueue(),
    rng: new GameRNG(seed),
    worldGuid: null,
    founderGuid: null,
    tick: 0,

    advancePhase() {
      set((state) => {
        const idx = PHASE_ORDER.indexOf(state.phase);
        const nextIdx = (idx + 1) % PHASE_ORDER.length;
        return { phase: PHASE_ORDER[nextIdx] };
      });
    },

    advanceDay() {
      set((state) => {
        let { year, month, day } = state.date;
        day++;
        if (day > daysInMonth(month, year)) {
          day = 1;
          month++;
          if (month > 12) {
            month = 1;
            year++;
          }
        }
        return { date: { year, month, day } };
      });
    },

    setPhase(phase: GamePhase) {
      set({ phase });
    },

    setGameFlag(flag: GameFlag) {
      set({ gameFlag: flag });
    },

    initGame(result: GameInitResult) {
      set({
        registry: result.registry,
        rng: result.rng,
        gameFlag: result.gameFlag,
        worldGuid: result.world.guid,
        founderGuid: result.founder.guid,
        tick: 1,
      });
    },

    setMemberActivity(guid: number, activity: Activity) {
      const { registry, tick } = get();
      const entity = registry.getByGuid(guid);
      if (entity?.hasComponent("Liberal")) {
        const lib = entity.getComponent<Liberal>("Liberal");
        lib.activity = activity;
        set({ tick: tick + 1 });
      }
    },
  }));
}
