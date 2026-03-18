import { createStore } from "zustand/vanilla";
import { ActionQueue } from "@/engine/core/actionQueue";
import { GameRNG } from "@/engine/core/random";
import { EntityRegistry } from "@/engine/ecs/entity";
import { STARTYEAR } from "@/engine/types/constants";
import { GameFlag, GamePhase } from "@/engine/types/enums";
import type { GameDate } from "@/engine/types/interfaces";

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

  // Actions
  advancePhase: () => void;
  advanceDay: () => void;
  setPhase: (phase: GamePhase) => void;
  setGameFlag: (flag: GameFlag) => void;
}

export function createGameStore(seed = 42) {
  return createStore<GameState>((set, _get) => ({
    phase: GamePhase.BASE,
    date: { year: STARTYEAR, month: 1, day: 1 },
    gameFlag: GameFlag.NORMAL,
    registry: new EntityRegistry(),
    actionQueue: new ActionQueue(),
    rng: new GameRNG(seed),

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
  }));
}
