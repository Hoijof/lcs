# P3 — Character Creation (Founder Questions) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the "Founder Questions" wizard — a step-by-step character creation screen where players name their character, choose gender, allocate attributes (via class presets or custom), select difficulty, enter an LCS slogan, and start the game with a fully initialized world.

**Architecture:** A React client component wizard (`FounderQuestions`) manages step state and collects player choices. On completion, a pure `initializeGame()` function creates the world (via WorldFactory), builds the founder creature (via CreatureFactory with overrides), attaches a Liberal component, creates a starting squad, and hydrates the Zustand game store. The game page (`app/game/page.tsx`) conditionally renders TitleScreen or FounderQuestions based on a top-level `appScreen` state. All game UI components are client components (`"use client"`).

**Tech Stack:** React 19, Next.js 16 (App Router, client components), Zustand, Vitest + React Testing Library, Tailwind 4

---

## File Map

### New Files — Engine
- `engine/factories/founderFactory.ts` — `initializeGame()` pure function: creates world, founder, squad, returns initialized state

### New Files — UI
- `ui/screens/TitleScreen.tsx` — New Game / Load Game buttons
- `ui/screens/FounderQuestions.tsx` — Wizard container with step management
- `ui/screens/founder/NameStep.tsx` — First + last name entry
- `ui/screens/founder/GenderStep.tsx` — Gender selection (Male / Female / Non-binary)
- `ui/screens/founder/ClassStep.tsx` — Character class presets + custom point allocation
- `ui/screens/founder/DifficultyStep.tsx` — Game difficulty selection
- `ui/screens/founder/SloganStep.tsx` — LCS slogan entry
- `ui/screens/GameShell.tsx` — Top-level screen router (title → founder → base mode stub)

### New Files — Tests
- `tests/engine/factories/founderFactory.test.ts` — Game initialization tests
- `tests/ui/screens/TitleScreen.test.tsx` — Title screen render + interaction tests
- `tests/ui/screens/FounderQuestions.test.tsx` — Full wizard flow integration test
- `tests/ui/screens/founder/NameStep.test.tsx` — Name entry tests
- `tests/ui/screens/founder/GenderStep.test.tsx` — Gender selection tests
- `tests/ui/screens/founder/ClassStep.test.tsx` — Class/attribute tests
- `tests/ui/screens/founder/DifficultyStep.test.tsx` — Difficulty tests
- `tests/ui/screens/founder/SloganStep.test.tsx` — Slogan tests

### Modified Files
- `app/game/page.tsx` — New file: mounts `GameShell` via dynamic import (SSR disabled)
- `app/page.tsx` — Redirect to `/game`
- `app/layout.tsx` — Update metadata (title, description)
- `engine/factories/creatureFactory.ts` — Extend `CreatureOverrides` with `gender`, `attributes`, `skills`, `juice` fields for founder customization
- `vitest.config.ts` — Add `.tsx` test glob and `setupFiles`

### New Files — Test Setup
- `tests/setup.ts` — Imports `@testing-library/jest-dom` for custom matchers

### Design Notes
- **All wizard step components** receive `onNext(data)` and `onBack()` callbacks. The parent `FounderQuestions` collects all data, then calls `initializeGame()` on final step.
- **Character class presets** define fixed attribute arrays + one starting skill. Custom mode uses a point-buy UI with 40 points. Custom mode does not include a skill selector — deliberate MVP simplification (custom founders start with no bonus skill).
- **CreatureOverrides extension**: The founder needs custom attributes (not random from definition), so we extend overrides to accept a full attribute map and skip the random distribution.
- **Uses `FOUNDER` creature definition** — the data already has a `FOUNDER` template in `data/creatures.json` with empty attributes/skills and typeName "Revolutionary". This is ideal as the base template.
- **No Phaser** needed — this is pure React.
- **Keyboard support**: Number keys for menu selections, Enter to confirm, Escape to go back. Added incrementally in P10 polish — wizard works with mouse/click for MVP.
- **Screen state is local React state** in `GameShell`, not Zustand. No `appScreen` in store — local state is simpler and avoids SSR hydration issues.
- **Dynamic import** for `GameShell` in the game page to avoid SSR issues with Zustand singleton state.

---

## Shared Constants

Used across multiple tasks — defined once here for reference:

```typescript
// Character class presets (design doc table)
export const CHARACTER_CLASSES = [
  { name: "Activist",    attributes: { HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4, AGILITY: 5, INTELLIGENCE: 6,  CHARISMA: 10 }, skill: "PERSUASION", skillLevel: 4 },
  { name: "Politician",  attributes: { HEART: 4, WISDOM: 6, HEALTH: 4, STRENGTH: 3, AGILITY: 3, INTELLIGENCE: 8,  CHARISMA: 12 }, skill: "LAW",        skillLevel: 4 },
  { name: "Gang Member", attributes: { HEART: 6, WISDOM: 3, HEALTH: 7, STRENGTH: 8, AGILITY: 7, INTELLIGENCE: 4,  CHARISMA: 5  }, skill: "STREET_SENSE",skillLevel: 4 },
  { name: "Student",     attributes: { HEART: 7, WISDOM: 3, HEALTH: 4, STRENGTH: 3, AGILITY: 4, INTELLIGENCE: 10, CHARISMA: 9  }, skill: "WRITING",     skillLevel: 4 },
  { name: "Musician",    attributes: { HEART: 8, WISDOM: 2, HEALTH: 4, STRENGTH: 3, AGILITY: 5, INTELLIGENCE: 5,  CHARISMA: 13 }, skill: "MUSIC",       skillLevel: 6 },
  { name: "Hacker",      attributes: { HEART: 5, WISDOM: 4, HEALTH: 4, STRENGTH: 3, AGILITY: 4, INTELLIGENCE: 12, CHARISMA: 8  }, skill: "COMPUTERS",   skillLevel: 6 },
] as const;
// Total attribute points per preset = 40
```

---

## Task 1: Extend CreatureOverrides for Founder Customization

The existing `CreatureOverrides` only supports `givenName`, `surname`, `alignment`. The founder needs full attribute/skill control.

**Files:**
- Modify: `engine/factories/creatureFactory.ts`
- Test: `tests/engine/factories/creatureFactory.test.ts`

- [ ] **Step 1: Write failing tests for extended overrides**

Add to `tests/engine/factories/creatureFactory.test.ts`:

```typescript
describe("founder overrides", () => {
  it("should use provided attributes instead of random distribution", () => {
    const customAttrs: Record<string, number> = {
      HEART: 8,
      WISDOM: 2,
      HEALTH: 5,
      STRENGTH: 4,
      AGILITY: 5,
      INTELLIGENCE: 6,
      CHARISMA: 10,
    };
    const entity = createCreature("FOUNDER", registry, rng, {
      givenName: "Max",
      surname: "Power",
      alignment: Alignment.ELITE_LIBERAL,
      attributes: customAttrs,
    });
    const base = entity.getComponent<CreatureBase>("CreatureBase");
    expect(base.attributes[Attribute.HEART]).toBe(8);
    expect(base.attributes[Attribute.WISDOM]).toBe(2);
    expect(base.attributes[Attribute.HEALTH]).toBe(5);
    expect(base.attributes[Attribute.STRENGTH]).toBe(4);
    expect(base.attributes[Attribute.AGILITY]).toBe(5);
    expect(base.attributes[Attribute.INTELLIGENCE]).toBe(6);
    expect(base.attributes[Attribute.CHARISMA]).toBe(10);
  });

  it("should use provided skills override", () => {
    const entity = createCreature("FOUNDER", registry, rng, {
      givenName: "Max",
      surname: "Power",
      skills: { PERSUASION: 4 },
    });
    const base = entity.getComponent<CreatureBase>("CreatureBase");
    expect(base.skills[Skill.PERSUASION]).toBe(4);
    // Definition skills should be ignored when overrides provided
    expect(base.skills[Skill.STREET_SENSE]).toBe(0);
  });

  it("should use provided juice override", () => {
    const entity = createCreature("FOUNDER", registry, rng, {
      givenName: "Max",
      juice: 10,
    });
    const base = entity.getComponent<CreatureBase>("CreatureBase");
    expect(base.juice).toBe(10);
  });

  it("should use provided gender override", () => {
    const entity = createCreature("FOUNDER", registry, rng, {
      givenName: "Max",
      gender: "FEMALE",
    });
    const info = entity.getComponent<CreatureInfo>("CreatureInfo");
    expect(info.genderLiberal).toBe("FEMALE");
    expect(info.genderConservative).toBe("FEMALE");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/engine/factories/creatureFactory.test.ts`
Expected: FAIL — `attributes` property does not exist on `CreatureOverrides`

- [ ] **Step 3: Extend CreatureOverrides and update createCreature**

In `engine/factories/creatureFactory.ts`:

```typescript
export interface CreatureOverrides {
  givenName?: string;
  surname?: string;
  alignment?: Alignment;
  gender?: string;
  attributes?: Record<string, number>;
  skills?: Record<string, number>;
  juice?: number;
}
```

In the `createCreature` function, update the attribute distribution section:

```typescript
// If overrides provide full attributes, use them directly (skip random distribution)
if (overrides?.attributes) {
  for (const [attrName, value] of Object.entries(overrides.attributes)) {
    const attr = ATTRIBUTE_MAP[attrName];
    if (attr !== undefined) {
      base.attributes[attr] = value;
    }
  }
} else {
  // ... existing random distribution logic (unchanged) ...
}

// If overrides provide skills, use them instead of definition skills
if (overrides?.skills) {
  for (const [skillName, value] of Object.entries(overrides.skills)) {
    const skill = SKILL_MAP[skillName];
    if (skill !== undefined) {
      base.skills[skill] = value;
    }
  }
} else {
  // ... existing def.skills logic (unchanged) ...
}

// Set juice (override takes priority)
if (overrides?.juice !== undefined) {
  base.juice = overrides.juice;
} else if (def.juice) {
  const [jMin, jMax] = def.juice;
  base.juice = jMin + rng.random(jMax - jMin + 1);
}
```

For gender, update the CreatureInfo section:

```typescript
const genderValue = overrides?.gender ?? def.gender;

const info: CreatureInfo = {
  // ...existing fields...
  genderLiberal: genderValue,
  genderConservative: genderValue,
  // ...
};
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/engine/factories/creatureFactory.test.ts`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add engine/factories/creatureFactory.ts tests/engine/factories/creatureFactory.test.ts
git commit -m "feat(p3): extend CreatureOverrides for founder customization"
```

---

## Task 2: Implement founderFactory — initializeGame()

The core engine function that wires world creation + founder character + LCS state together.

**Files:**
- Create: `engine/factories/founderFactory.ts`
- Create: `tests/engine/factories/founderFactory.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/engine/factories/founderFactory.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import {
  initializeGame,
  type FounderConfig,
} from "@/engine/factories/founderFactory";
import { EntityRegistry } from "@/engine/ecs/entity";
import { GameRNG } from "@/engine/core/random";
import { GameFlag } from "@/engine/types/enums";
import type { CreatureInfo, Liberal, LCSState, Squad } from "@/engine/types/interfaces";

describe("initializeGame", () => {
  let config: FounderConfig;

  beforeEach(() => {
    config = {
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "We need a slogan!",
      seed: 42,
    };
  });

  it("should return world, city, locations, and founder", () => {
    const result = initializeGame(config);
    expect(result.world).toBeDefined();
    expect(result.city).toBeDefined();
    expect(result.locations.length).toBeGreaterThan(0);
    expect(result.founder).toBeDefined();
    expect(result.registry).toBeInstanceOf(EntityRegistry);
    expect(result.rng).toBeInstanceOf(GameRNG);
    expect(result.gameFlag).toBe(GameFlag.NORMAL);
  });

  it("should create founder with correct name and alignment", () => {
    const result = initializeGame(config);
    const info = result.founder.getComponent<CreatureInfo>("CreatureInfo");
    expect(info.givenName).toBe("Max");
    expect(info.surname).toBe("Power");
    expect(info.alignment).toBe(2); // ELITE_LIBERAL
  });

  it("should attach Liberal component to founder", () => {
    const result = initializeGame(config);
    expect(result.founder.hasComponent("Liberal")).toBe(true);
    const lib = result.founder.getComponent<Liberal>("Liberal");
    expect(lib.status).toBe(0); // LiberalStatus.ACTIVE
    expect(lib.homeBaseGuid).not.toBeNull();
  });

  it("should set founder as LCS founder with correct slogan", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCSState");
    expect(lcs.founderGuid).toBe(result.founder.guid);
    expect(lcs.slogan).toBe("We need a slogan!");
  });

  it("should create initial squad containing founder", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCSState");
    expect(lcs.squads.length).toBe(1);
    expect(lcs.squads[0].members).toContain(result.founder.guid);
    expect(lcs.squads[0].name).toBe("Liberal Crime Squad");
  });

  it("should set starting money to $200", () => {
    const result = initializeGame(config);
    const lcs = result.world.getComponent<LCSState>("LCSState");
    expect(lcs.money).toBe(200);
  });

  it("should respect difficulty flag", () => {
    config.difficulty = GameFlag.NIGHTMARE;
    const result = initializeGame(config);
    expect(result.gameFlag).toBe(GameFlag.NIGHTMARE);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/engine/factories/founderFactory.test.ts`
Expected: FAIL — module `@/engine/factories/founderFactory` not found

- [ ] **Step 3: Implement founderFactory**

Create `engine/factories/founderFactory.ts`:

```typescript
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
import type { Liberal, LCSState, Squad, SiteBase } from "@/engine/types/interfaces";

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

  // 1. Create world (nation, city, districts, locations, government, public opinion)
  const { world, city, locations } = createWorld(registry, rng, gameFlag);

  // 2. Create founder creature from FOUNDER template (has empty attributes/skills)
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

  // 3. Find the Homeless Shelter as starting base
  const shelter = locations.find((loc) => {
    const base = loc.getComponent<SiteBase>("SiteBase");
    return base && loc.def === "RESIDENTIAL_SHELTER";
  });
  const homeBaseGuid = shelter?.guid ?? locations[0]?.guid ?? null;

  // 4. Attach Liberal component
  const liberal: Liberal = {
    status: LiberalStatus.ACTIVE,
    activity: Activity.NONE,
    squadGuid: null, // Squads are identified via LCSState.squads array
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

  // 6. Update LCS state
  const lcs = world.getComponent<LCSState>("LCSState");
  lcs.founderGuid = founder.guid;
  lcs.slogan = config.slogan;
  lcs.squads = [squad];
  lcs.activeSquadIndex = 0;
  lcs.money = 200;

  return { world, city, locations, founder, registry, rng, gameFlag, seed: config.seed ?? 0 };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/engine/factories/founderFactory.test.ts`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add engine/factories/founderFactory.ts tests/engine/factories/founderFactory.test.ts
git commit -m "feat(p3): add founderFactory with initializeGame()"
```

---

## Task 3: Set Up React Testing Library

React component tests need `@testing-library/react`, `@testing-library/jest-dom`, and the vitest config must include `.tsx` test files.

**Files:**
- Modify: `vitest.config.ts`
- Create: `tests/setup.ts`
- Modify: `package.json` (install dependencies)

- [ ] **Step 1: Install React Testing Library**

Run:
```bash
bun add -d @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: Create test setup file**

Create `tests/setup.ts`:

```typescript
import "@testing-library/jest-dom";
```

- [ ] **Step 3: Update vitest.config.ts**

Update `vitest.config.ts` to include `.tsx` test files and reference the setup file:

```typescript
import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 4: Verify existing tests still pass**

Run: `bunx vitest run`
Expected: ALL existing tests PASS (152 tests)

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts tests/setup.ts package.json bun.lock
git commit -m "chore(p3): add React Testing Library and test setup"
```

---

## Task 4: Title Screen Component

**Files:**
- Create: `ui/screens/TitleScreen.tsx`
- Create: `tests/ui/screens/TitleScreen.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/TitleScreen.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TitleScreen } from "@/ui/screens/TitleScreen";

describe("TitleScreen", () => {
  it("should display game title", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should have New Game button", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(screen.getByRole("button", { name: /new game/i })).toBeInTheDocument();
  });

  it("should call onNewGame when button clicked", () => {
    const onNewGame = vi.fn();
    render(<TitleScreen onNewGame={onNewGame} />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    expect(onNewGame).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/TitleScreen.test.tsx`
Expected: FAIL — module not found


- [ ] **Step 3: Implement TitleScreen**

Create `ui/screens/TitleScreen.tsx`:

```tsx
"use client";

interface TitleScreenProps {
  onNewGame: () => void;
}

export function TitleScreen({ onNewGame }: TitleScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <h1 className="text-4xl font-bold mb-2 text-white">
        Liberal Crime Squad
      </h1>
      <p className="text-sm mb-12 text-green-600">
        A Political Strategy Game
      </p>
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={onNewGame}
          className="px-8 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-lg"
        >
          New Game
        </button>
        <button
          type="button"
          disabled
          className="px-8 py-3 border border-gray-700 text-gray-700 font-mono text-lg cursor-not-allowed"
        >
          Load Game
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/TitleScreen.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/TitleScreen.tsx tests/ui/screens/TitleScreen.test.tsx
git commit -m "feat(p3): add TitleScreen component"
```

---

## Task 5: NameStep Component

**Files:**
- Create: `ui/screens/founder/NameStep.tsx`
- Create: `tests/ui/screens/founder/NameStep.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/founder/NameStep.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NameStep } from "@/ui/screens/founder/NameStep";

describe("NameStep", () => {
  it("should render first and last name inputs", () => {
    render(<NameStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
  });

  it("should call onNext with names when submitted", () => {
    const onNext = vi.fn();
    render(<NameStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onNext).toHaveBeenCalledWith({ givenName: "Max", surname: "Power" });
  });

  it("should not submit with empty first name", () => {
    const onNext = vi.fn();
    render(<NameStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onNext).not.toHaveBeenCalled();
  });

  it("should pre-fill with initial values if provided", () => {
    render(
      <NameStep
        onNext={() => {}}
        onBack={() => {}}
        initial={{ givenName: "Max", surname: "Power" }}
      />,
    );
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Max");
    expect(screen.getByLabelText(/last name/i)).toHaveValue("Power");
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<NameStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/founder/NameStep.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement NameStep**

Create `ui/screens/founder/NameStep.tsx`:

```tsx
"use client";

import { useState } from "react";

interface NameStepProps {
  onNext: (data: { givenName: string; surname: string }) => void;
  onBack: () => void;
  initial?: { givenName: string; surname: string };
}

export function NameStep({ onNext, onBack, initial }: NameStepProps) {
  const [givenName, setGivenName] = useState(initial?.givenName ?? "");
  const [surname, setSurname] = useState(initial?.surname ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!givenName.trim()) return;
    onNext({ givenName: givenName.trim(), surname: surname.trim() });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <h2 className="text-xl text-white">What is your name?</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="givenName" className="text-green-400">
          First Name
        </label>
        <input
          id="givenName"
          type="text"
          value={givenName}
          onChange={(e) => setGivenName(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          autoFocus
          maxLength={30}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="surname" className="text-green-400">
          Last Name
        </label>
        <input
          id="surname"
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          maxLength={30}
        />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
        >
          Back
        </button>
        <button
          type="submit"
          className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono"
        >
          Next
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/founder/NameStep.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/founder/NameStep.tsx tests/ui/screens/founder/NameStep.test.tsx
git commit -m "feat(p3): add NameStep wizard component"
```

---

## Task 6: GenderStep Component

**Files:**
- Create: `ui/screens/founder/GenderStep.tsx`
- Create: `tests/ui/screens/founder/GenderStep.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/founder/GenderStep.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GenderStep } from "@/ui/screens/founder/GenderStep";

describe("GenderStep", () => {
  it("should render three gender options", () => {
    render(<GenderStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByRole("button", { name: /male/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /female/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /non-binary/i }),
    ).toBeInTheDocument();
  });

  it("should call onNext with selected gender", () => {
    const onNext = vi.fn();
    render(<GenderStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /female/i }));
    expect(onNext).toHaveBeenCalledWith({ gender: "FEMALE" });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<GenderStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/founder/GenderStep.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement GenderStep**

Create `ui/screens/founder/GenderStep.tsx`:

```tsx
"use client";

interface GenderStepProps {
  onNext: (data: { gender: string }) => void;
  onBack: () => void;
}

const GENDERS = [
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Non-binary", value: "NEUTRAL" },
] as const;

export function GenderStep({ onNext, onBack }: GenderStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">What is your gender?</h2>
      <div className="flex flex-col gap-3">
        {GENDERS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => onNext({ gender: value })}
            className="px-6 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left"
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onBack}
        className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono self-start"
      >
        Back
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/founder/GenderStep.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/founder/GenderStep.tsx tests/ui/screens/founder/GenderStep.test.tsx
git commit -m "feat(p3): add GenderStep wizard component"
```

---

## Task 7: ClassStep Component (Presets + Custom Allocation)

This is the most complex wizard step — it shows class presets and a custom point-buy mode.

**Files:**
- Create: `ui/screens/founder/ClassStep.tsx`
- Create: `tests/ui/screens/founder/ClassStep.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/founder/ClassStep.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ClassStep } from "@/ui/screens/founder/ClassStep";

describe("ClassStep", () => {
  it("should render all class preset buttons", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByRole("button", { name: /activist/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /politician/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /gang member/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /student/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /musician/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /hacker/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /custom/i })).toBeInTheDocument();
  });

  it("should call onNext with preset attributes when class selected", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));
    expect(onNext).toHaveBeenCalledWith({
      attributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      skill: "PERSUASION",
      skillLevel: 4,
    });
  });

  it("should show custom allocation when Custom clicked", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    // Should show attribute sliders/buttons
    expect(screen.getByText(/heart/i)).toBeInTheDocument();
    expect(screen.getByText(/points remaining/i)).toBeInTheDocument();
  });

  it("should enforce 40 total points in custom mode", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));

    // Should show confirm button (disabled until all points spent)
    const confirm = screen.getByRole("button", { name: /confirm/i });
    // With default 1 per attribute (7 points), 33 remaining — button should be disabled
    expect(confirm).toBeDisabled();
  });

  it("should allow incrementing and decrementing attributes in custom mode", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));

    // Find the + button for HEART
    const heartPlus = screen.getByTestId("attr-HEART-plus");
    fireEvent.click(heartPlus);
    fireEvent.click(heartPlus);

    // HEART should now be 3 (started at 1)
    expect(screen.getByTestId("attr-HEART-value")).toHaveTextContent("3");
  });

  it("should not allow attributes below minimum (1)", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));

    // HEART starts at 1 — minus button should be disabled
    const heartMinus = screen.getByTestId("attr-HEART-minus");
    expect(heartMinus).toBeDisabled();
  });

  it("should not allow attributes above maximum (15)", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));

    // Click plus on HEART many times
    const heartPlus = screen.getByTestId("attr-HEART-plus");
    for (let i = 0; i < 20; i++) {
      fireEvent.click(heartPlus);
    }
    // Value should be capped at 15
    expect(screen.getByTestId("attr-HEART-value")).toHaveTextContent("15");
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<ClassStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/founder/ClassStep.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement ClassStep**

Create `ui/screens/founder/ClassStep.tsx`:

```tsx
"use client";

import { useState } from "react";

interface ClassStepProps {
  onNext: (data: {
    attributes: Record<string, number>;
    skill: string;
    skillLevel: number;
  }) => void;
  onBack: () => void;
}

const CHARACTER_CLASSES = [
  {
    name: "Activist",
    attributes: { HEART: 8, WISDOM: 2, HEALTH: 5, STRENGTH: 4, AGILITY: 5, INTELLIGENCE: 6, CHARISMA: 10 },
    skill: "PERSUASION",
    skillLevel: 4,
  },
  {
    name: "Politician",
    attributes: { HEART: 4, WISDOM: 6, HEALTH: 4, STRENGTH: 3, AGILITY: 3, INTELLIGENCE: 8, CHARISMA: 12 },
    skill: "LAW",
    skillLevel: 4,
  },
  {
    name: "Gang Member",
    attributes: { HEART: 6, WISDOM: 3, HEALTH: 7, STRENGTH: 8, AGILITY: 7, INTELLIGENCE: 4, CHARISMA: 5 },
    skill: "STREET_SENSE",
    skillLevel: 4,
  },
  {
    name: "Student",
    attributes: { HEART: 7, WISDOM: 3, HEALTH: 4, STRENGTH: 3, AGILITY: 4, INTELLIGENCE: 10, CHARISMA: 9 },
    skill: "WRITING",
    skillLevel: 4,
  },
  {
    name: "Musician",
    attributes: { HEART: 8, WISDOM: 2, HEALTH: 4, STRENGTH: 3, AGILITY: 5, INTELLIGENCE: 5, CHARISMA: 13 },
    skill: "MUSIC",
    skillLevel: 6,
  },
  {
    name: "Hacker",
    attributes: { HEART: 5, WISDOM: 4, HEALTH: 4, STRENGTH: 3, AGILITY: 4, INTELLIGENCE: 12, CHARISMA: 8 },
    skill: "COMPUTERS",
    skillLevel: 6,
  },
] as const;

const ATTR_NAMES = [
  "HEART",
  "WISDOM",
  "HEALTH",
  "STRENGTH",
  "AGILITY",
  "INTELLIGENCE",
  "CHARISMA",
] as const;

const TOTAL_POINTS = 40;
const MIN_ATTR = 1;
const MAX_ATTR = 15;

export function ClassStep({ onNext, onBack }: ClassStepProps) {
  const [customMode, setCustomMode] = useState(false);
  const [attrs, setAttrs] = useState<Record<string, number>>(
    Object.fromEntries(ATTR_NAMES.map((a) => [a, MIN_ATTR])),
  );

  const pointsUsed = Object.values(attrs).reduce((s, v) => s + v, 0);
  const pointsRemaining = TOTAL_POINTS - pointsUsed;

  function handleIncrement(attr: string) {
    if (pointsRemaining <= 0 || attrs[attr] >= MAX_ATTR) return;
    setAttrs((prev) => ({ ...prev, [attr]: prev[attr] + 1 }));
  }

  function handleDecrement(attr: string) {
    if (attrs[attr] <= MIN_ATTR) return;
    setAttrs((prev) => ({ ...prev, [attr]: prev[attr] - 1 }));
  }

  function handleCustomConfirm() {
    if (pointsRemaining !== 0) return;
    onNext({ attributes: { ...attrs }, skill: "", skillLevel: 0 });
  }

  if (customMode) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="text-xl text-white">Allocate Attributes</h2>
        <p className="text-green-600">
          Points remaining: <span className="text-white">{pointsRemaining}</span>
        </p>
        <div className="flex flex-col gap-2">
          {ATTR_NAMES.map((attr) => (
            <div key={attr} className="flex items-center gap-3">
              <span className="w-32 text-green-400">{attr}</span>
              <button
                type="button"
                data-testid={`attr-${attr}-minus`}
                onClick={() => handleDecrement(attr)}
                disabled={attrs[attr] <= MIN_ATTR}
                className="w-8 h-8 border border-green-400 text-green-400 disabled:border-gray-700 disabled:text-gray-700 font-mono"
              >
                -
              </button>
              <span
                data-testid={`attr-${attr}-value`}
                className="w-8 text-center text-white font-mono"
              >
                {attrs[attr]}
              </span>
              <button
                type="button"
                data-testid={`attr-${attr}-plus`}
                onClick={() => handleIncrement(attr)}
                disabled={pointsRemaining <= 0 || attrs[attr] >= MAX_ATTR}
                className="w-8 h-8 border border-green-400 text-green-400 disabled:border-gray-700 disabled:text-gray-700 font-mono"
              >
                +
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setCustomMode(false)}
            className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleCustomConfirm}
            disabled={pointsRemaining !== 0}
            className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono disabled:border-gray-700 disabled:text-gray-700 disabled:hover:bg-transparent disabled:hover:text-gray-700"
          >
            Confirm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">Choose your background</h2>
      <div className="flex flex-col gap-3">
        {CHARACTER_CLASSES.map((cls) => (
          <button
            key={cls.name}
            type="button"
            onClick={() =>
              onNext({
                attributes: { ...cls.attributes },
                skill: cls.skill,
                skillLevel: cls.skillLevel,
              })
            }
            className="px-6 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left"
          >
            {cls.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCustomMode(true)}
          className="px-6 py-3 border border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black transition-colors font-mono text-left"
        >
          Custom
        </button>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono self-start"
      >
        Back
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/founder/ClassStep.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/founder/ClassStep.tsx tests/ui/screens/founder/ClassStep.test.tsx
git commit -m "feat(p3): add ClassStep with presets and custom point allocation"
```

---

## Task 8: DifficultyStep Component

**Files:**
- Create: `ui/screens/founder/DifficultyStep.tsx`
- Create: `tests/ui/screens/founder/DifficultyStep.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/founder/DifficultyStep.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DifficultyStep } from "@/ui/screens/founder/DifficultyStep";
import { GameFlag } from "@/engine/types/enums";

describe("DifficultyStep", () => {
  it("should render three difficulty options", () => {
    render(<DifficultyStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByRole("button", { name: /normal/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /nightmare/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /no ccs/i })).toBeInTheDocument();
  });

  it("should call onNext with NORMAL flag", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /normal/i }));
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NORMAL });
  });

  it("should call onNext with NIGHTMARE flag", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /nightmare/i }));
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NIGHTMARE });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<DifficultyStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/founder/DifficultyStep.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement DifficultyStep**

Create `ui/screens/founder/DifficultyStep.tsx`:

```tsx
"use client";

import { GameFlag } from "@/engine/types/enums";

interface DifficultyStepProps {
  onNext: (data: { difficulty: GameFlag }) => void;
  onBack: () => void;
}

const DIFFICULTIES = [
  {
    label: "Normal",
    value: GameFlag.NORMAL,
    desc: "Standard experience. CCS activates at high public mood.",
  },
  {
    label: "Nightmare",
    value: GameFlag.NIGHTMARE,
    desc: "Hard mode. CCS is active from the start.",
  },
  {
    label: "No CCS",
    value: GameFlag.NO_CCS,
    desc: "No Conservative Crime Squad opposition.",
  },
] as const;

export function DifficultyStep({ onNext, onBack }: DifficultyStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">Select Difficulty</h2>
      <div className="flex flex-col gap-3">
        {DIFFICULTIES.map(({ label, value, desc }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNext({ difficulty: value })}
            className="px-6 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left"
          >
            <span className="font-bold">{label}</span>
            <span className="block text-sm opacity-70">{desc}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onBack}
        className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono self-start"
      >
        Back
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/founder/DifficultyStep.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/founder/DifficultyStep.tsx tests/ui/screens/founder/DifficultyStep.test.tsx
git commit -m "feat(p3): add DifficultyStep wizard component"
```

---

## Task 9: SloganStep Component

**Files:**
- Create: `ui/screens/founder/SloganStep.tsx`
- Create: `tests/ui/screens/founder/SloganStep.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/founder/SloganStep.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SloganStep } from "@/ui/screens/founder/SloganStep";

describe("SloganStep", () => {
  it("should render slogan input with default value", () => {
    render(<SloganStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByLabelText(/slogan/i)).toHaveValue(
      "We need a slogan!",
    );
  });

  it("should call onNext with slogan when submitted", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/slogan/i), {
      target: { value: "Power to the people!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(onNext).toHaveBeenCalledWith({ slogan: "Power to the people!" });
  });

  it("should use default slogan if empty", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/slogan/i), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(onNext).toHaveBeenCalledWith({ slogan: "We need a slogan!" });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<SloganStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/founder/SloganStep.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement SloganStep**

Create `ui/screens/founder/SloganStep.tsx`:

```tsx
"use client";

import { useState } from "react";

const DEFAULT_SLOGAN = "We need a slogan!";

interface SloganStepProps {
  onNext: (data: { slogan: string }) => void;
  onBack: () => void;
}

export function SloganStep({ onNext, onBack }: SloganStepProps) {
  const [slogan, setSlogan] = useState(DEFAULT_SLOGAN);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext({ slogan: slogan.trim() || DEFAULT_SLOGAN });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <h2 className="text-xl text-white">
        What is the LCS slogan?
      </h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="slogan" className="text-green-400">
          Slogan
        </label>
        <input
          id="slogan"
          type="text"
          value={slogan}
          onChange={(e) => setSlogan(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          autoFocus
          maxLength={60}
        />
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
        >
          Back
        </button>
        <button
          type="submit"
          className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono"
        >
          Start Game
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/founder/SloganStep.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/founder/SloganStep.tsx tests/ui/screens/founder/SloganStep.test.tsx
git commit -m "feat(p3): add SloganStep wizard component"
```

---

## Task 10: FounderQuestions Wizard Container

Assembles all 5 steps into a wizard flow, collects data, and calls `initializeGame()` on completion.

**Files:**
- Create: `ui/screens/FounderQuestions.tsx`
- Create: `tests/ui/screens/FounderQuestions.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/ui/screens/FounderQuestions.test.tsx`:

```typescript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FounderQuestions } from "@/ui/screens/FounderQuestions";
import { GameFlag } from "@/engine/types/enums";

describe("FounderQuestions", () => {
  it("should start on name step", () => {
    render(<FounderQuestions onComplete={() => {}} onCancel={() => {}} />);
    expect(screen.getByText(/what is your name/i)).toBeInTheDocument();
  });

  it("should advance through all steps and call onComplete", () => {
    const onComplete = vi.fn();
    render(<FounderQuestions onComplete={onComplete} onCancel={() => {}} />);

    // Step 1: Name
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    // Step 2: Gender
    fireEvent.click(screen.getByRole("button", { name: /male/i }));

    // Step 3: Class
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));

    // Step 4: Difficulty
    fireEvent.click(screen.getByRole("button", { name: /^normal/i }));

    // Step 5: Slogan — should show default slogan
    expect(screen.getByLabelText(/slogan/i)).toHaveValue("We need a slogan!");
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    expect(onComplete).toHaveBeenCalledWith({
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "We need a slogan!",
    });
  });

  it("should go back from gender to name", () => {
    render(<FounderQuestions onComplete={() => {}} onCancel={() => {}} />);

    // Fill name and advance
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    // Now on gender step — go back
    fireEvent.click(screen.getByRole("button", { name: /back/i }));

    // Should be on name step with preserved data
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Max");
  });

  it("should call onCancel when back from first step", () => {
    const onCancel = vi.fn();
    render(<FounderQuestions onComplete={() => {}} onCancel={onCancel} />);
    // NameStep has a back button — clicking it on step 0 triggers onCancel
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/FounderQuestions.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement FounderQuestions**

Create `ui/screens/FounderQuestions.tsx`:

```tsx
"use client";

import { useState } from "react";
import { NameStep } from "@/ui/screens/founder/NameStep";
import { GenderStep } from "@/ui/screens/founder/GenderStep";
import { ClassStep } from "@/ui/screens/founder/ClassStep";
import { DifficultyStep } from "@/ui/screens/founder/DifficultyStep";
import { SloganStep } from "@/ui/screens/founder/SloganStep";
import type { GameFlag } from "@/engine/types/enums";

export interface FounderData {
  givenName: string;
  surname: string;
  gender: string;
  classAttributes: Record<string, number>;
  classSkill: string;
  classSkillLevel: number;
  difficulty: GameFlag;
  slogan: string;
}

interface FounderQuestionsProps {
  onComplete: (data: FounderData) => void;
  onCancel: () => void;
}

type Step = "name" | "gender" | "class" | "difficulty" | "slogan";

const STEP_ORDER: Step[] = [
  "name",
  "gender",
  "class",
  "difficulty",
  "slogan",
];

export function FounderQuestions({
  onComplete,
  onCancel,
}: FounderQuestionsProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<Partial<FounderData>>({});

  const currentStep = STEP_ORDER[stepIndex];

  function advance(stepData: Partial<FounderData>) {
    const merged = { ...data, ...stepData };
    setData(merged);

    if (stepIndex === STEP_ORDER.length - 1) {
      onComplete(merged as FounderData);
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  function goBack() {
    if (stepIndex === 0) {
      onCancel();
    } else {
      setStepIndex((i) => i - 1);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <div className="w-full max-w-lg px-6">
        <p className="text-xs text-gray-600 mb-6">
          Step {stepIndex + 1} of {STEP_ORDER.length}
        </p>
        {currentStep === "name" && (
          <NameStep
            onNext={(d) => advance(d)}
            onBack={goBack}
            initial={
              data.givenName
                ? { givenName: data.givenName, surname: data.surname ?? "" }
                : undefined
            }
          />
        )}
        {currentStep === "gender" && (
          <GenderStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
        {currentStep === "class" && (
          <ClassStep
            onNext={(d) =>
              advance({
                classAttributes: d.attributes,
                classSkill: d.skill,
                classSkillLevel: d.skillLevel,
              })
            }
            onBack={goBack}
          />
        )}
        {currentStep === "difficulty" && (
          <DifficultyStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
        {currentStep === "slogan" && (
          <SloganStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/FounderQuestions.test.tsx`
Expected: ALL PASS

- [ ] **Step 5: Commit**

```bash
git add ui/screens/FounderQuestions.tsx tests/ui/screens/FounderQuestions.test.tsx
git commit -m "feat(p3): add FounderQuestions wizard container"
```

---

## Task 11: GameShell + Game Page Integration

Wire TitleScreen → FounderQuestions → BaseMode(stub) into the `/game` page.

**Files:**
- Create: `ui/screens/GameShell.tsx`
- Modify: `app/game/page.tsx` (create new)
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Write failing test for GameShell**

The full integration test for GameShell verifies screen transitions:

Create `tests/ui/screens/GameShell.test.tsx`:

```typescript
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GameShell } from "@/ui/screens/GameShell";

describe("GameShell", () => {
  it("should start on title screen", () => {
    render(<GameShell />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /new game/i }),
    ).toBeInTheDocument();
  });

  it("should navigate to founder questions on New Game", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    expect(screen.getByText(/what is your name/i)).toBeInTheDocument();
  });

  it("should return to title on back from first wizard step", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    // NameStep has a back button — on step 0 it triggers cancel → back to title
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should transition to base mode after completing wizard", async () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));

    // Complete wizard
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    fireEvent.click(screen.getByRole("button", { name: /male/i }));
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));
    fireEvent.click(screen.getByRole("button", { name: /^normal/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    // Should show base mode stub
    await waitFor(() => {
      expect(screen.getByText(/base mode/i)).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bunx vitest run tests/ui/screens/GameShell.test.tsx`
Expected: FAIL — module not found

- [ ] **Step 3: Implement GameShell and wire up pages**

Create `ui/screens/GameShell.tsx`:

```tsx
"use client";

import { useState } from "react";
import { TitleScreen } from "@/ui/screens/TitleScreen";
import {
  FounderQuestions,
  type FounderData,
} from "@/ui/screens/FounderQuestions";
import { initializeGame } from "@/engine/factories/founderFactory";
import { resetGameStore } from "@/lib/store";

type Screen = "title" | "founder" | "base";

export function GameShell() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("title");

  function handleNewGame() {
    setCurrentScreen("founder");
  }

  function handleFounderComplete(data: FounderData) {
    // Initialize game engine with founder data
    const result = initializeGame({
      ...data,
      seed: Date.now(),
    });

    // Reset store with new game state
    const store = resetGameStore(result.seed);
    const state = store.getState();
    // Transfer registry and game flag to store
    // (For now, the store creates its own registry — future tasks will
    // wire this properly when base mode needs it)
    state.setGameFlag(result.gameFlag);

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

  // Base mode stub — replaced in P4
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <h1 className="text-2xl text-white mb-4">Base Mode</h1>
      <p className="text-green-600">
        Base mode will be implemented in P4.
      </p>
    </div>
  );
}
```

Create `app/game/page.tsx` (must be a Client Component to use `ssr: false` with `next/dynamic` — see Next.js 16 docs `node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`):

```tsx
"use client";

import dynamic from "next/dynamic";

const GameShell = dynamic(
  () => import("@/ui/screens/GameShell").then((m) => m.GameShell),
  { ssr: false },
);

export default function GamePage() {
  return <GameShell />;
}
```

Update `app/layout.tsx` — change metadata:

```tsx
export const metadata: Metadata = {
  title: "Liberal Crime Squad",
  description:
    "A turn-based tactical strategy and political simulation game.",
};
```

Update `app/page.tsx` — redirect to game:

```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/game");
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `bunx vitest run tests/ui/screens/GameShell.test.tsx`
Expected: ALL PASS

Also run the full test suite:
Run: `bunx vitest run`
Expected: ALL PASS (existing 152 + new tests)

- [ ] **Step 5: Commit**

```bash
git add ui/screens/GameShell.tsx app/game/page.tsx app/page.tsx app/layout.tsx tests/ui/screens/GameShell.test.tsx
git commit -m "feat(p3): add GameShell with screen routing and game page"
```

---

## Task 12: Verify Build & Update Roadmap

**Files:**
- Modify: `plans/MVP/mvp-roadmap.md`

- [ ] **Step 1: Run linter**

Run: `bun run lint`
Expected: No errors (fix any formatting/lint issues)

- [ ] **Step 2: Run formatter**

Run: `bun run format`
Expected: Files formatted

- [ ] **Step 3: Run full test suite**

Run: `bunx vitest run`
Expected: ALL tests pass (152 existing + ~30 new ≈ 180+ total)

- [ ] **Step 4: Run production build**

Run: `bun run build`
Expected: Build succeeds without errors

- [ ] **Step 5: Update roadmap**

In `plans/MVP/mvp-roadmap.md`:
- Change P3 status from `TODO` to `DONE`
- Add Memory Log entry for P3 completion with test counts and key decisions

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "docs: mark P3 complete, update roadmap"
```
