import type { GameState } from "@/engine/core/masterController";
import type { Entity } from "@/engine/ecs/entity";
import { Activity } from "@/engine/types/enums";
import type {
  CreatureInfo,
  LCSState,
  Liberal,
  SiteBase,
  Squad,
} from "@/engine/types/interfaces";

export interface SquadMemberView {
  guid: number;
  name: string;
  activity: Activity;
  status: string;
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function selectLCS(state: GameState): LCSState | null {
  if (state.worldGuid == null) return null;
  const world = state.registry.getByGuid(state.worldGuid);
  if (!world?.hasComponent("LCS")) return null;
  return world.getComponent<LCSState>("LCS");
}

export function selectFounder(state: GameState): Entity | null {
  if (state.founderGuid == null) return null;
  return state.registry.getByGuid(state.founderGuid) ?? null;
}

export function selectFounderInfo(state: GameState): CreatureInfo | null {
  const founder = selectFounder(state);
  if (!founder?.hasComponent("CreatureInfo")) return null;
  return founder.getComponent<CreatureInfo>("CreatureInfo");
}

export function selectActiveSquad(state: GameState): Squad | null {
  const lcs = selectLCS(state);
  if (!lcs) return null;
  const squad = lcs.squads[lcs.activeSquadIndex];
  return squad ?? null;
}

// Cache keyed by (squad object ref, tick) to return stable SquadMemberView[].
// This prevents infinite re-render loops in React when the selector is used with
// useSyncExternalStore — new object references on every call would break shallow equality.
const _squadMembersCache = new WeakMap<
  object,
  { tick: number; result: SquadMemberView[] }
>();

export function selectSquadMembers(state: GameState): SquadMemberView[] {
  const squad = selectActiveSquad(state);
  if (!squad) return [];

  const cached = _squadMembersCache.get(squad);
  if (cached && cached.tick === state.tick) {
    return cached.result;
  }

  const result = squad.members.flatMap((guid) => {
    const entity = state.registry.getByGuid(guid);
    if (!entity) return [];

    const info = entity.hasComponent("CreatureInfo")
      ? entity.getComponent<CreatureInfo>("CreatureInfo")
      : null;
    const liberal = entity.hasComponent("Liberal")
      ? entity.getComponent<Liberal>("Liberal")
      : null;

    const givenName = info?.givenName ?? "";
    const surname = info?.surname ?? "";
    const name = `${givenName} ${surname}`.trim();

    return [
      {
        guid,
        name,
        activity: liberal?.activity ?? Activity.NONE,
        status: liberal?.status != null ? String(liberal.status) : "",
      },
    ];
  });

  _squadMembersCache.set(squad, { tick: state.tick, result });
  return result;
}

export function selectDateString(state: GameState): string {
  const { year, month, day } = state.date;
  const monthName = MONTH_NAMES[month - 1] ?? "Unknown";
  return `${monthName} ${day}, ${year}`;
}

export function selectHomeBase(state: GameState): string | null {
  const founder = selectFounder(state);
  if (!founder?.hasComponent("Liberal")) return null;
  const liberal = founder.getComponent<Liberal>("Liberal");
  if (liberal.homeBaseGuid == null) return null;
  const baseEntity = state.registry.getByGuid(liberal.homeBaseGuid);
  if (!baseEntity?.hasComponent("SiteBase")) return null;
  return baseEntity.getComponent<SiteBase>("SiteBase").name;
}
