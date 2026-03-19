# P4 — Base Mode UI (Main Hub) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the central hub screen where players manage their organization, view squad members with activities, and advance the day — connecting the game initialization from P3 to a live, interactive UI.

**Architecture:** The Zustand store is extended with an `initGame(result)` action that absorbs the `GameInitResult` (registry, rng, gameFlag, and GUID references to world/founder entities). The `BaseMode` component reads game state via `useGameStore()` selectors and renders sub-panels (Header, SquadPanel, MenuBar, StatusBar). Activity assignment uses a simple modal. "Wait" triggers `advanceDay()`. A keyboard handler routes hotkeys to actions. GameShell is updated to render `BaseMode` instead of the stub.

**Tech Stack:** React 19, Next.js 16, Zustand, TypeScript, Vitest + RTL, Tailwind 4

---

## File Map

### New Files — Engine
- `engine/core/gameSelectors.ts` — Pure selector functions that extract derived state from the store (founder entity, LCS state, squad members, location names, etc.)

### New Files — UI
- `ui/screens/BaseMode.tsx` — Main hub container, keyboard handler, panel switching
- `ui/screens/base/Header.tsx` — Org name, slogan, money, date display
- `ui/screens/base/SquadPanel.tsx` — Active squad member list with status/activity
- `ui/screens/base/MenuBar.tsx` — Action hotkey buttons (S/A/B/T/V/W/X)
- `ui/screens/base/StatusBar.tsx` — Bottom status/message area
- `ui/screens/base/ActivityModal.tsx` — Activity assignment popup for a member
- `ui/common/MenuOption.tsx` — Reusable hotkey + label button component

### Modified Files
- `engine/core/masterController.ts` — Add `initGame(result)` action, add `worldGuid`/`founderGuid` to state
- `lib/store.ts` — No changes needed (already exposes `resetGameStore` and `useGameStore`)
- `ui/screens/GameShell.tsx` — Wire `initGame()` into store, render `BaseMode` instead of stub

### Test Files
- `tests/engine/core/gameSelectors.test.ts` — Selector unit tests
- `tests/engine/core/masterController.test.ts` — initGame action test (add to existing)
- `tests/ui/screens/BaseMode.test.tsx` — Integration test for base mode
- `tests/ui/screens/base/Header.test.tsx` — Header display tests
- `tests/ui/screens/base/SquadPanel.test.tsx` — Squad panel tests
- `tests/ui/screens/base/MenuBar.test.tsx` — Menu bar tests
- `tests/ui/screens/base/ActivityModal.test.tsx` — Activity assignment tests

### Design Notes
- **Store holds GUIDs, not entities.** The store keeps `worldGuid` and `founderGuid`. Selectors use `registry.getByGuid()` to access entities and their components. This keeps the store serializable.
- **`initGame(result)`** replaces the store's default empty registry/rng with the ones from `GameInitResult`. This is the critical bridge between P3's initialization and P4's UI.
- **Selectors are pure functions** that take `GameState` and return derived data. Components use `useGameStore(selector)` for reactive updates.
- **MVP activities**: Only NONE, COMMUNITY_SERVICE, DONATIONS. Activity processing (actual effects) is deferred to P7.
- **Keyboard handler**: A single `useEffect` on `BaseMode` listens for keydown. Maps single keys to actions. No chord bindings in MVP.
- **"Wait" button**: Calls `advanceDay()` on the store. Actual phase cycle processing is P7 — for now it just increments the date.
- **Zustand reactivity**: ECS components are mutable objects. Mutating them directly (e.g., `lib.activity = X`) does NOT trigger Zustand re-renders because the `registry` reference is unchanged. Solution: the store has a `tick` counter that increments on any ECS mutation. All selectors that depend on ECS data include `state.tick` in their output to force re-evaluation. Store actions like `setMemberActivity(guid, activity)` perform the mutation AND increment `tick` via `set()`.
- **Stubs**: Travel (P5), View Agenda, Save Game, Equipment, Base Management are stub buttons that show "Coming soon" in the status bar.

---

## Task 1: Extend Store with initGame Action

The store needs to accept the initialized game result and hold entity references.

**Files:**
- Modify: `engine/core/masterController.ts`
- Modify: `tests/engine/core/masterController.test.ts`

- [ ] **Step 1: Write failing tests**

Add to `tests/engine/core/masterController.test.ts`:

```typescript
import { initializeGame } from "@/engine/factories/founderFactory";
import { GameFlag, Activity } from "@/engine/types/enums";

describe("initGame", () => {
  it("should absorb GameInitResult into store", () => {
    const store = createGameStore(42);
    const result = initializeGame({
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4,
        AGILITY: 5, INTELLIGENCE: 6, CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "Test slogan",
      seed: 42,
    });

    store.getState().initGame(result);

    const state = store.getState();
    expect(state.worldGuid).toBe(result.world.guid);
    expect(state.founderGuid).toBe(result.founder.guid);
    expect(state.gameFlag).toBe(GameFlag.NORMAL);
    expect(state.tick).toBe(1);
    // Registry should contain the world's entities
    expect(state.registry.getByGuid(result.world.guid)).toBeDefined();
    expect(state.registry.getByGuid(result.founder.guid)).toBeDefined();
  });

  it("should set member activity and increment tick", () => {
    const store = createGameStore(42);
    const result = initializeGame({
      givenName: "Max", surname: "Power", gender: "MALE",
      classAttributes: { HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4, AGILITY: 5, INTELLIGENCE: 6, CHARISMA: 10 },
      classSkill: "PERSUASION", classSkillLevel: 4,
      difficulty: GameFlag.NORMAL, slogan: "Test", seed: 42,
    });
    store.getState().initGame(result);

    const founderGuid = result.founder.guid;
    store.getState().setMemberActivity(founderGuid, Activity.DONATIONS);

    const state = store.getState();
    expect(state.tick).toBe(2); // 1 from initGame, +1 from setMemberActivity
    const lib = state.registry.getByGuid(founderGuid)!.getComponent<any>("Liberal");
    expect(lib.activity).toBe(Activity.DONATIONS);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/engine/core/masterController.test.ts`
Expected: FAIL — `initGame` and `worldGuid`/`founderGuid` don't exist

- [ ] **Step 3: Implement**

In `engine/core/masterController.ts`, add to `GameState`:

```typescript
import type { GameInitResult } from "@/engine/factories/founderFactory";
import { Activity } from "@/engine/types/enums";
import type { Liberal } from "@/engine/types/interfaces";

export interface GameState {
  // ... existing fields ...
  worldGuid: number | null;
  founderGuid: number | null;
  tick: number; // Increments on any ECS mutation to trigger Zustand re-renders

  // ... existing actions ...
  initGame: (result: GameInitResult) => void;
  setMemberActivity: (guid: number, activity: Activity) => void;
}
```

In `createGameStore`, add initial values and actions:

```typescript
worldGuid: null,
founderGuid: null,
tick: 0,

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
  const { registry, tick } = _get();
  const entity = registry.getByGuid(guid);
  if (entity?.hasComponent("Liberal")) {
    const lib = entity.getComponent<Liberal>("Liberal");
    lib.activity = activity;
    set({ tick: tick + 1 });
  }
},
```

**Note:** Change `_get` to `get` in the function signature: `(set, get) => ({`

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/engine/core/masterController.test.ts`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add engine/core/masterController.ts tests/engine/core/masterController.test.ts
git commit -m "feat(p4): add initGame action to store"
```

---

## Task 2: Game Selectors

Pure functions that derive UI-friendly data from the store. These are the bridge between raw ECS data and React components.

**Files:**
- Create: `engine/core/gameSelectors.ts`
- Create: `tests/engine/core/gameSelectors.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/engine/core/gameSelectors.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { createGameStore, type GameState } from "@/engine/core/masterController";
import { initializeGame } from "@/engine/factories/founderFactory";
import { GameFlag, Activity } from "@/engine/types/enums";
import {
  selectLCS,
  selectFounder,
  selectFounderInfo,
  selectActiveSquad,
  selectSquadMembers,
  selectDateString,
  selectHomeBase,
} from "@/engine/core/gameSelectors";
import type { Liberal } from "@/engine/types/interfaces";

describe("gameSelectors", () => {
  let state: GameState;

  beforeEach(() => {
    const store = createGameStore(42);
    const result = initializeGame({
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4,
        AGILITY: 5, INTELLIGENCE: 6, CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "Test slogan",
      seed: 42,
    });
    store.getState().initGame(result);
    state = store.getState();
  });

  it("selectLCS should return LCS state", () => {
    const lcs = selectLCS(state);
    expect(lcs).toBeDefined();
    expect(lcs!.money).toBe(200);
    expect(lcs!.slogan).toBe("Test slogan");
    expect(lcs!.founderGuid).toBe(state.founderGuid);
  });

  it("selectFounderInfo should return founder name and alignment", () => {
    const info = selectFounderInfo(state);
    expect(info).toBeDefined();
    expect(info!.givenName).toBe("Max");
    expect(info!.surname).toBe("Power");
  });

  it("selectActiveSquad should return the current squad", () => {
    const squad = selectActiveSquad(state);
    expect(squad).toBeDefined();
    expect(squad!.name).toBe("Liberal Crime Squad");
    expect(squad!.members.length).toBe(1);
  });

  it("selectSquadMembers should return member details", () => {
    const members = selectSquadMembers(state);
    expect(members.length).toBe(1);
    expect(members[0].name).toBe("Max Power");
    expect(members[0].activity).toBe(Activity.NONE);
  });

  it("selectDateString should format the date", () => {
    const dateStr = selectDateString(state);
    expect(dateStr).toBe("January 1, 2017");
  });

  it("selectHomeBase should return the home base name", () => {
    const baseName = selectHomeBase(state);
    expect(baseName).toBeDefined();
    expect(typeof baseName).toBe("string");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/engine/core/gameSelectors.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement selectors**

Create `engine/core/gameSelectors.ts`:

```typescript
import type { GameState } from "@/engine/core/masterController";
import type {
  LCSState,
  CreatureInfo,
  Liberal,
  Squad,
  SiteBase,
} from "@/engine/types/interfaces";
import { Activity } from "@/engine/types/enums";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function selectLCS(state: GameState): LCSState | null {
  if (state.worldGuid === null) return null;
  const world = state.registry.getByGuid(state.worldGuid);
  if (!world) return null;
  return world.getComponent<LCSState>("LCS");
}

export function selectFounder(state: GameState) {
  if (state.founderGuid === null) return null;
  return state.registry.getByGuid(state.founderGuid) ?? null;
}

export function selectFounderInfo(state: GameState): CreatureInfo | null {
  const founder = selectFounder(state);
  if (!founder) return null;
  return founder.getComponent<CreatureInfo>("CreatureInfo");
}

export function selectActiveSquad(state: GameState): Squad | null {
  const lcs = selectLCS(state);
  if (!lcs || lcs.squads.length === 0) return null;
  return lcs.squads[lcs.activeSquadIndex] ?? null;
}

export interface SquadMemberView {
  guid: number;
  name: string;
  activity: Activity;
  status: string;
}

export function selectSquadMembers(state: GameState): SquadMemberView[] {
  const squad = selectActiveSquad(state);
  if (!squad) return [];

  return squad.members.map((guid) => {
    const entity = state.registry.getByGuid(guid);
    if (!entity) return { guid, name: "Unknown", activity: Activity.NONE, status: "?" };

    const info = entity.getComponent<CreatureInfo>("CreatureInfo");
    const lib = entity.hasComponent("Liberal")
      ? entity.getComponent<Liberal>("Liberal")
      : null;

    const name = info
      ? `${info.givenName} ${info.surname}`.trim()
      : "Unknown";

    return {
      guid,
      name,
      activity: lib?.activity ?? Activity.NONE,
      status: "Active",
    };
  });
}

export function selectDateString(state: GameState): string {
  const { year, month, day } = state.date;
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

export function selectHomeBase(state: GameState): string | null {
  const founder = selectFounder(state);
  if (!founder || !founder.hasComponent("Liberal")) return null;
  const lib = founder.getComponent<Liberal>("Liberal");
  if (lib.homeBaseGuid === null) return null;
  const base = state.registry.getByGuid(lib.homeBaseGuid);
  if (!base || !base.hasComponent("SiteBase")) return null;
  return base.getComponent<SiteBase>("SiteBase").name;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/engine/core/gameSelectors.test.ts`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add engine/core/gameSelectors.ts tests/engine/core/gameSelectors.test.ts
git commit -m "feat(p4): add game state selectors"
```

---

## Task 3: MenuOption Reusable Component

A small building block used by MenuBar.

**Files:**
- Create: `ui/common/MenuOption.tsx`
- Create: `tests/ui/common/MenuOption.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/common/MenuOption.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MenuOption } from "@/ui/common/MenuOption";

describe("MenuOption", () => {
  it("should display hotkey and label", () => {
    render(<MenuOption hotkey="W" label="Wait" onClick={() => {}} />);
    expect(screen.getByText("W")).toBeInTheDocument();
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });

  it("should call onClick when clicked", () => {
    const onClick = vi.fn();
    render(<MenuOption hotkey="W" label="Wait" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("should render as disabled when disabled prop is true", () => {
    render(<MenuOption hotkey="X" label="Save" onClick={() => {}} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/common/MenuOption.test.tsx`

- [ ] **Step 3: Implement**

Create `ui/common/MenuOption.tsx`:

```tsx
"use client";

interface MenuOptionProps {
  hotkey: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function MenuOption({ hotkey, label, onClick, disabled }: MenuOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-3 py-1 font-mono text-sm hover:bg-green-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
    >
      <span className="text-yellow-400 font-bold">[{hotkey}]</span>
      <span className="text-green-400">{label}</span>
    </button>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/common/MenuOption.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/common/MenuOption.tsx tests/ui/common/MenuOption.test.tsx
git commit -m "feat(p4): add MenuOption reusable component"
```

---

## Task 4: Header Component

Displays organization name, slogan, money, and date.

**Files:**
- Create: `ui/screens/base/Header.tsx`
- Create: `tests/ui/screens/base/Header.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/base/Header.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "@/ui/screens/base/Header";

describe("Header", () => {
  const props = {
    slogan: "We need a slogan!",
    money: 200,
    dateString: "January 1, 2017",
  };

  it("should display organization name", () => {
    render(<Header {...props} />);
    expect(screen.getByText(/liberal crime squad/i)).toBeInTheDocument();
  });

  it("should display slogan", () => {
    render(<Header {...props} />);
    expect(screen.getByText("We need a slogan!")).toBeInTheDocument();
  });

  it("should display money", () => {
    render(<Header {...props} />);
    expect(screen.getByText("$200")).toBeInTheDocument();
  });

  it("should display date", () => {
    render(<Header {...props} />);
    expect(screen.getByText("January 1, 2017")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/base/Header.test.tsx`

- [ ] **Step 3: Implement**

Create `ui/screens/base/Header.tsx`:

```tsx
"use client";

interface HeaderProps {
  slogan: string;
  money: number;
  dateString: string;
}

export function Header({ slogan, money, dateString }: HeaderProps) {
  return (
    <div className="border-b border-green-800 pb-2 mb-2">
      <div className="flex justify-between items-baseline">
        <div>
          <span className="text-white font-bold">LIBERAL CRIME SQUAD</span>
          <span className="text-green-600 ml-3 text-sm">{slogan}</span>
        </div>
        <span className="text-yellow-400 font-bold">${money}</span>
      </div>
      <div className="text-green-600 text-sm">{dateString}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/base/Header.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/base/Header.tsx tests/ui/screens/base/Header.test.tsx
git commit -m "feat(p4): add Header component"
```

---

## Task 5: SquadPanel Component

Shows active squad members with their name, activity, and status.

**Files:**
- Create: `ui/screens/base/SquadPanel.tsx`
- Create: `tests/ui/screens/base/SquadPanel.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/base/SquadPanel.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SquadPanel } from "@/ui/screens/base/SquadPanel";
import { Activity } from "@/engine/types/enums";
import type { SquadMemberView } from "@/engine/core/gameSelectors";

describe("SquadPanel", () => {
  const members: SquadMemberView[] = [
    { guid: 1, name: "Max Power", activity: Activity.NONE, status: "Active" },
    { guid: 2, name: "Jane Doe", activity: Activity.DONATIONS, status: "Active" },
  ];

  it("should display squad name", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should display all members", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText("Max Power")).toBeInTheDocument();
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
  });

  it("should display activity labels", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText(/lay low/i)).toBeInTheDocument();
    expect(screen.getByText(/donations/i)).toBeInTheDocument();
  });

  it("should call onMemberClick with guid when member clicked", () => {
    const onMemberClick = vi.fn();
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={onMemberClick}
      />,
    );
    fireEvent.click(screen.getByText("Max Power"));
    expect(onMemberClick).toHaveBeenCalledWith(1);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/base/SquadPanel.test.tsx`

- [ ] **Step 3: Implement**

Create `ui/screens/base/SquadPanel.tsx`:

```tsx
"use client";

import { Activity } from "@/engine/types/enums";
import type { SquadMemberView } from "@/engine/core/gameSelectors";

const ACTIVITY_LABELS: Record<number, string> = {
  [Activity.NONE]: "Lay Low",
  [Activity.COMMUNITY_SERVICE]: "Community Service",
  [Activity.DONATIONS]: "Donations",
};

function activityLabel(activity: Activity): string {
  return ACTIVITY_LABELS[activity] ?? `Activity ${activity}`;
}

interface SquadPanelProps {
  squadName: string;
  members: SquadMemberView[];
  onMemberClick: (guid: number) => void;
}

export function SquadPanel({ squadName, members, onMemberClick }: SquadPanelProps) {
  return (
    <div className="py-2">
      <h3 className="text-white font-bold mb-2">
        Active Squad: {squadName}
      </h3>
      {members.length === 0 ? (
        <p className="text-gray-600 text-sm">No members in squad.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {members.map((m, i) => (
            <button
              key={m.guid}
              type="button"
              onClick={() => onMemberClick(m.guid)}
              className="flex items-center gap-4 px-2 py-1 hover:bg-green-900 transition-colors text-left font-mono text-sm"
            >
              <span className="text-yellow-400 w-4">{i + 1}.</span>
              <span className="text-green-400 w-40">{m.name}</span>
              <span className="text-green-600">{activityLabel(m.activity)}</span>
              <span className="text-gray-500 ml-auto">{m.status}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/base/SquadPanel.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/base/SquadPanel.tsx tests/ui/screens/base/SquadPanel.test.tsx
git commit -m "feat(p4): add SquadPanel component"
```

---

## Task 6: MenuBar and StatusBar Components

**Files:**
- Create: `ui/screens/base/MenuBar.tsx`
- Create: `ui/screens/base/StatusBar.tsx`
- Create: `tests/ui/screens/base/MenuBar.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/base/MenuBar.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MenuBar } from "@/ui/screens/base/MenuBar";

describe("MenuBar", () => {
  const actions = {
    onActivate: vi.fn(),
    onWait: vi.fn(),
    onTravel: vi.fn(),
    onStatusMessage: vi.fn(),
  };

  it("should render all menu options", () => {
    render(<MenuBar {...actions} />);
    expect(screen.getByText("Activate")).toBeInTheDocument();
    expect(screen.getByText("Wait")).toBeInTheDocument();
    expect(screen.getByText("Travel")).toBeInTheDocument();
  });

  it("should call onWait when Wait clicked", () => {
    render(<MenuBar {...actions} />);
    fireEvent.click(screen.getByText("Wait").closest("button")!);
    expect(actions.onWait).toHaveBeenCalledOnce();
  });

  it("should call onActivate when Activate clicked", () => {
    render(<MenuBar {...actions} />);
    fireEvent.click(screen.getByText("Activate").closest("button")!);
    expect(actions.onActivate).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/base/MenuBar.test.tsx`

- [ ] **Step 3: Implement MenuBar and StatusBar**

Create `ui/screens/base/MenuBar.tsx`:

```tsx
"use client";

import { MenuOption } from "@/ui/common/MenuOption";

interface MenuBarProps {
  onActivate: () => void;
  onWait: () => void;
  onTravel: () => void;
  onStatusMessage: (msg: string) => void;
}

export function MenuBar({
  onActivate,
  onWait,
  onTravel,
  onStatusMessage,
}: MenuBarProps) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-green-800 py-2 mb-2">
      <MenuOption hotkey="A" label="Activate" onClick={onActivate} />
      <MenuOption hotkey="T" label="Travel" onClick={onTravel} />
      <MenuOption
        hotkey="E"
        label="Equip"
        onClick={() => onStatusMessage("Equipment coming soon.")}
      />
      <MenuOption
        hotkey="B"
        label="Base"
        onClick={() => onStatusMessage("Base management coming soon.")}
      />
      <MenuOption
        hotkey="V"
        label="Agenda"
        onClick={() => onStatusMessage("Agenda view coming soon.")}
      />
      <MenuOption hotkey="W" label="Wait" onClick={onWait} />
      <MenuOption
        hotkey="X"
        label="Save"
        onClick={() => onStatusMessage("Save system coming soon.")}
        disabled
      />
    </div>
  );
}
```

Create `tests/ui/screens/base/StatusBar.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBar } from "@/ui/screens/base/StatusBar";

describe("StatusBar", () => {
  it("should display the message", () => {
    render(<StatusBar message="A day passes..." />);
    expect(screen.getByText(/a day passes/i)).toBeInTheDocument();
  });

  it("should display Ready when message is empty", () => {
    render(<StatusBar message="" />);
    expect(screen.getByText(/ready/i)).toBeInTheDocument();
  });
});
```

Create `ui/screens/base/StatusBar.tsx`:

```tsx
"use client";

interface StatusBarProps {
  message: string;
}

export function StatusBar({ message }: StatusBarProps) {
  return (
    <div className="border-t border-green-800 pt-2 mt-auto">
      <p className="text-green-600 text-sm font-mono">
        &gt; {message || "Ready."}
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/base/MenuBar.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/base/MenuBar.tsx ui/screens/base/StatusBar.tsx tests/ui/screens/base/MenuBar.test.tsx tests/ui/screens/base/StatusBar.test.tsx
git commit -m "feat(p4): add MenuBar and StatusBar components"
```

---

## Task 7: ActivityModal Component

Simple modal for assigning activities to squad members.

**Files:**
- Create: `ui/screens/base/ActivityModal.tsx`
- Create: `tests/ui/screens/base/ActivityModal.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/base/ActivityModal.test.tsx`:

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActivityModal } from "@/ui/screens/base/ActivityModal";
import { Activity } from "@/engine/types/enums";

describe("ActivityModal", () => {
  it("should display member name", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/max power/i)).toBeInTheDocument();
  });

  it("should display activity options", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /lay low/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /community service/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /donations/i })).toBeInTheDocument();
  });

  it("should call onSelect with chosen activity", () => {
    const onSelect = vi.fn();
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={onSelect}
        onClose={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /donations/i }));
    expect(onSelect).toHaveBeenCalledWith(Activity.DONATIONS);
  });

  it("should call onClose when close button clicked", () => {
    const onClose = vi.fn();
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("should highlight current activity", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.DONATIONS}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    const donationsBtn = screen.getByRole("button", { name: /donations/i });
    expect(donationsBtn.className).toContain("bg-green");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/base/ActivityModal.test.tsx`

- [ ] **Step 3: Implement**

Create `ui/screens/base/ActivityModal.tsx`:

```tsx
"use client";

import { Activity } from "@/engine/types/enums";

const MVP_ACTIVITIES = [
  { activity: Activity.NONE, label: "Lay Low", desc: "Stay hidden, reduce heat" },
  { activity: Activity.COMMUNITY_SERVICE, label: "Community Service", desc: "+Public opinion, +Persuasion XP" },
  { activity: Activity.DONATIONS, label: "Donations", desc: "+Income based on Persuasion" },
] as const;

interface ActivityModalProps {
  memberName: string;
  currentActivity: Activity;
  onSelect: (activity: Activity) => void;
  onClose: () => void;
}

export function ActivityModal({
  memberName,
  currentActivity,
  onSelect,
  onClose,
}: ActivityModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-950 border border-green-800 p-6 max-w-md w-full font-mono">
        <h3 className="text-white font-bold mb-4">
          Assign Activity — {memberName}
        </h3>
        <div className="flex flex-col gap-2 mb-4">
          {MVP_ACTIVITIES.map(({ activity, label, desc }) => (
            <button
              key={activity}
              type="button"
              onClick={() => onSelect(activity)}
              className={`px-4 py-2 border text-left transition-colors ${
                currentActivity === activity
                  ? "border-green-400 bg-green-900 text-white"
                  : "border-green-800 text-green-400 hover:bg-green-900"
              }`}
            >
              <span className="font-bold">{label}</span>
              <span className="block text-xs text-green-600">{desc}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/base/ActivityModal.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/base/ActivityModal.tsx tests/ui/screens/base/ActivityModal.test.tsx
git commit -m "feat(p4): add ActivityModal component"
```

---

## Task 8: BaseMode Container + Keyboard Handler

The main hub container that orchestrates all panels, handles keyboard input, and manages local UI state (status message, active modal).

**Files:**
- Create: `ui/screens/BaseMode.tsx`
- Create: `tests/ui/screens/BaseMode.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/BaseMode.test.tsx`:

```tsx
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BaseMode } from "@/ui/screens/BaseMode";
import { createGameStore } from "@/engine/core/masterController";
import { initializeGame } from "@/engine/factories/founderFactory";
import { GameFlag } from "@/engine/types/enums";
import * as storeModule from "@/lib/store";

// Mock the store module to use a test store
let testStore: ReturnType<typeof createGameStore>;

function setupTestStore() {
  testStore = createGameStore(42);
  const result = initializeGame({
    givenName: "Max",
    surname: "Power",
    gender: "MALE",
    classAttributes: {
      HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4,
      AGILITY: 5, INTELLIGENCE: 6, CHARISMA: 10,
    },
    classSkill: "PERSUASION",
    classSkillLevel: 4,
    difficulty: GameFlag.NORMAL,
    slogan: "Test slogan",
    seed: 42,
  });
  testStore.getState().initGame(result);

  // Override getGameStore to return our test store
  vi.spyOn(storeModule, "getGameStore").mockReturnValue(testStore);
}

import { vi } from "vitest";

describe("BaseMode", () => {
  beforeEach(() => {
    setupTestStore();
  });

  it("should display the header with money and date", () => {
    render(<BaseMode />);
    expect(screen.getByText("$200")).toBeInTheDocument();
    expect(screen.getByText("January 1, 2017")).toBeInTheDocument();
  });

  it("should display squad members", () => {
    render(<BaseMode />);
    expect(screen.getByText("Max Power")).toBeInTheDocument();
  });

  it("should display menu options", () => {
    render(<BaseMode />);
    expect(screen.getByText("Wait")).toBeInTheDocument();
    expect(screen.getByText("Activate")).toBeInTheDocument();
  });

  it("should advance day when Wait is clicked", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Wait").closest("button")!);
    expect(screen.getByText("January 2, 2017")).toBeInTheDocument();
  });

  it("should handle W key to advance day", () => {
    render(<BaseMode />);
    fireEvent.keyDown(document, { key: "w" });
    expect(screen.getByText("January 2, 2017")).toBeInTheDocument();
  });

  it("should show activity modal when Activate clicked", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Activate").closest("button")!);
    // Should show modal for first member
    expect(screen.getByText(/assign activity/i)).toBeInTheDocument();
    expect(screen.getByText(/max power/i)).toBeInTheDocument();
  });

  it("should show status message for stub features", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Base").closest("button")!);
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/BaseMode.test.tsx`

- [ ] **Step 3: Implement BaseMode**

Create `ui/screens/BaseMode.tsx`:

```tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { useGameStore } from "@/lib/store";
import {
  selectLCS,
  selectActiveSquad,
  selectSquadMembers,
  selectDateString,
  selectHomeBase,
} from "@/engine/core/gameSelectors";
import { Header } from "@/ui/screens/base/Header";
import { SquadPanel } from "@/ui/screens/base/SquadPanel";
import { MenuBar } from "@/ui/screens/base/MenuBar";
import { StatusBar } from "@/ui/screens/base/StatusBar";
import { ActivityModal } from "@/ui/screens/base/ActivityModal";
import type { Activity } from "@/engine/types/enums";

export function BaseMode() {
  const lcs = useGameStore(selectLCS);
  const squad = useGameStore(selectActiveSquad);
  const members = useGameStore(selectSquadMembers);
  const dateString = useGameStore(selectDateString);
  const homeBase = useGameStore(selectHomeBase);
  const advanceDay = useGameStore((s) => s.advanceDay);
  const setMemberActivity = useGameStore((s) => s.setMemberActivity);
  // Subscribe to tick so ECS mutations trigger re-renders
  useGameStore((s) => s.tick);

  const [statusMessage, setStatusMessage] = useState("Ready.");
  const [activityModalGuid, setActivityModalGuid] = useState<number | null>(null);

  const handleWait = useCallback(() => {
    advanceDay();
    setStatusMessage("A day passes...");
  }, [advanceDay]);

  const handleActivate = useCallback(() => {
    if (members.length > 0) {
      setActivityModalGuid(members[0].guid);
    }
  }, [members]);

  const handleTravel = useCallback(() => {
    setStatusMessage("Travel/Site Mode coming in P5.");
  }, []);

  const handleActivitySelect = useCallback(
    (activity: Activity) => {
      if (activityModalGuid === null) return;
      setMemberActivity(activityModalGuid, activity);
      setActivityModalGuid(null);
      setStatusMessage("Activity assigned.");
    },
    [activityModalGuid, setMemberActivity],
  );

  const handleMemberClick = useCallback((guid: number) => {
    setActivityModalGuid(guid);
  }, []);

  // Keyboard handler
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (activityModalGuid !== null) return; // Modal is open, skip hotkeys

      switch (e.key.toLowerCase()) {
        case "w":
          handleWait();
          break;
        case "a":
          handleActivate();
          break;
        case "t":
          handleTravel();
          break;
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleWait, handleActivate, handleTravel, activityModalGuid]);

  if (!lcs) {
    return (
      <div className="min-h-screen bg-black text-red-400 font-mono p-4">
        Error: Game not initialized.
      </div>
    );
  }

  const activeMember = activityModalGuid !== null
    ? members.find((m) => m.guid === activityModalGuid)
    : null;

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono p-4 flex flex-col">
      <Header
        slogan={lcs.slogan}
        money={lcs.money}
        dateString={dateString}
      />
      <MenuBar
        onActivate={handleActivate}
        onWait={handleWait}
        onTravel={handleTravel}
        onStatusMessage={setStatusMessage}
      />
      <SquadPanel
        squadName={squad?.name ?? "No Squad"}
        members={members}
        onMemberClick={handleMemberClick}
      />
      {homeBase && (
        <p className="text-green-600 text-sm mt-2">
          Location: {homeBase}
        </p>
      )}
      <StatusBar message={statusMessage} />

      {activityModalGuid !== null && activeMember && (
        <ActivityModal
          memberName={activeMember.name}
          currentActivity={activeMember.activity}
          onSelect={handleActivitySelect}
          onClose={() => setActivityModalGuid(null)}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/BaseMode.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/BaseMode.tsx tests/ui/screens/BaseMode.test.tsx
git commit -m "feat(p4): add BaseMode container with keyboard handler"
```

---

## Task 9: Wire GameShell to BaseMode + Store

Replace the base mode stub in GameShell with the real BaseMode, and properly wire `initGame()` into the store.

**Files:**
- Modify: `ui/screens/GameShell.tsx`
- Modify: `tests/ui/screens/GameShell.test.tsx`

- [ ] **Step 1: Update GameShell tests**

Update `tests/ui/screens/GameShell.test.tsx` — the "transition to base mode" test should now verify real Base Mode renders:

```typescript
// Add this test or update existing:
it("should show base mode with money after completing wizard", async () => {
  render(<GameShell />);
  fireEvent.click(screen.getByRole("button", { name: /new game/i }));

  // Complete wizard
  fireEvent.change(screen.getByLabelText(/first name/i), { target: { value: "Max" } });
  fireEvent.change(screen.getByLabelText(/last name/i), { target: { value: "Power" } });
  fireEvent.click(screen.getByRole("button", { name: /next/i }));
  fireEvent.click(screen.getByRole("button", { name: /^male$/i }));
  fireEvent.click(screen.getByRole("button", { name: /activist/i }));
  fireEvent.click(screen.getByRole("button", { name: /normal/i }));
  fireEvent.click(screen.getByRole("button", { name: /start game/i }));

  await waitFor(() => {
    expect(screen.getByText("$200")).toBeInTheDocument();
    expect(screen.getByText("Max Power")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/GameShell.test.tsx`
Expected: FAIL — still shows stub base mode

- [ ] **Step 3: Update GameShell**

In `ui/screens/GameShell.tsx`, replace the stub with the real BaseMode and wire `initGame()`:

```tsx
"use client";

import { useState } from "react";
import { TitleScreen } from "@/ui/screens/TitleScreen";
import {
  FounderQuestions,
  type FounderData,
} from "@/ui/screens/FounderQuestions";
import { BaseMode } from "@/ui/screens/BaseMode";
import { initializeGame } from "@/engine/factories/founderFactory";
import { getGameStore, resetGameStore } from "@/lib/store";

type Screen = "title" | "founder" | "base";

export function GameShell() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("title");

  function handleNewGame() {
    setCurrentScreen("founder");
  }

  function handleFounderComplete(data: FounderData) {
    const result = initializeGame({ ...data, seed: Date.now() });
    const store = resetGameStore(result.seed);
    store.getState().initGame(result);
    setCurrentScreen("base");
  }

  function handleCancel() {
    setCurrentScreen("title");
  }

  if (currentScreen === "title") {
    return <TitleScreen onNewGame={handleNewGame} />;
  }

  if (currentScreen === "founder") {
    return (
      <FounderQuestions
        onComplete={handleFounderComplete}
        onCancel={handleCancel}
      />
    );
  }

  return <BaseMode />;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/GameShell.test.tsx`

Then run full suite: `bunx vitest run`

- [ ] **Step 5: Commit**

```bash
git add ui/screens/GameShell.tsx tests/ui/screens/GameShell.test.tsx
git commit -m "feat(p4): wire GameShell to BaseMode with store integration"
```

---

## Task 10: Verify Build & Update Roadmap

**Files:**
- Modify: `plans/MVP/mvp-roadmap.md`

- [ ] **Step 1: Run linter**

Run: `bun run lint`
Fix any errors in P4 files.

- [ ] **Step 2: Run formatter**

Run: `bun run format`

- [ ] **Step 3: Run full test suite**

Run: `bunx vitest run`
Expected: ALL tests pass

- [ ] **Step 4: Run production build**

Run: `bun run build`
Expected: Build succeeds

- [ ] **Step 5: Update roadmap**

In `plans/MVP/mvp-roadmap.md`:
- Change P4 status from `TODO` to `DONE`
- Add Memory Log entry with test counts, key decisions, and architecture notes

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "docs: mark P4 complete, update roadmap"
```
