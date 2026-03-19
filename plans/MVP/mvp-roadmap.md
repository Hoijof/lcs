# MVP Phase Roadmap — Liberal Crime Squad Web

**Goal:** Deliver a playable core loop — character creation → base management → squad mission → combat → day cycle → news — as a Next.js + Phaser web app.

**Status:** IN PROGRESS

---

## Task Tracking

### Priorities (Core Loop)

| ID | Milestone | Status | Complexity | Dependencies |
|----|-----------|--------|------------|--------------|
| P1 | Project Foundation & Engine Core | DONE | HIGH | — |
| P2 | Data Layer & JSON Definitions | DONE | HIGH | P1 |
| P3 | Character Creation (Founder Questions) | DONE | MEDIUM | P1, P2 |
| P4 | Base Mode UI (Main Hub) | DONE | HIGH | P1, P2, P3 |
| P5 | Site Mode & Tile Map (Phaser) | TODO | VERY HIGH | P1, P2, P4 |
| P6 | Basic Combat System | TODO | HIGH | P5 |
| P7 | Day Cycle & Activity Processing | TODO | HIGH | P4 |
| P8 | Basic News & Public Opinion | TODO | MEDIUM | P7 |
| P9 | Save/Load System | TODO | MEDIUM | P1-P8 |
| P10 | MVP Integration & Polish | TODO | MEDIUM | P1-P9 |

### Improvements (Post-MVP Candidates)

| ID | Item | Status | Notes |
|----|------|--------|-------|
| I1 | Chase System | BACKLOG | Phase 2 |
| I2 | Criminal Justice & Trials | BACKLOG | Phase 2 |
| I3 | Dating & Recruitment | BACKLOG | Phase 2 |
| I4 | Shopping & Economy | BACKLOG | Phase 2 |
| I5 | Full Political System & Elections | BACKLOG | Phase 3 |
| I6 | CCS Enemy Org | BACKLOG | Phase 3 |
| I7 | Hostage & Interrogation | BACKLOG | Phase 3 |
| I8 | Safe House Sieges | BACKLOG | Phase 3 |
| I9 | Portrait Generation | BACKLOG | Phase 4 |
| I10 | All 37 Location Types | BACKLOG | Phase 4 |
| I11 | Full 115 Creature Types | BACKLOG | Phase 4 |
| I12 | Car Theft System | BACKLOG | Phase 2 |

---

## Milestone Details

### P1 — Project Foundation & Engine Core

**Goal:** Establish the ECS architecture, state management (Zustand), TypeScript type system, constants, and game phase state machine. Set up testing infrastructure (Vitest).

**Scope:**
- Entity-Component System (Entity, Component base classes)
- MasterController singleton (Zustand store) with phase state machine
- Action queue system (nested, event-driven)
- All enumerations and constants from Section 28
- Type definitions for all core interfaces
- Vitest + React Testing Library setup
- Project structure matching recommended architecture (Section 30)

**Complexity:** HIGH — foundational, everything depends on this.

---

### P2 — Data Layer & JSON Definitions

**Goal:** Convert all 13 XML data files from the original Unity game to JSON via automated conversion script, build a data loading system, and implement the three factories (World, Creature, Item) for the full game content set.

**Scope:**
- Automated XML→JSON conversion script (`scripts/convert-xml.ts`) reading from `LCS_Unity/Assets/StreamingAssets/XML/`
- All 13 JSON data files: creatures (115), items (139), attacks (38), locations (39), laws, bodies, names, nation, news, base, locationGen, portraits, mapSpecials
- GameData loader with typed accessors (replaces Unity's XML parsing)
- CreatureFactory — generate any creature from definition (attributes, equipment, name, body)
- ItemFactory — generate any item from definition (weapons, armor, clips, vehicles, loot)
- WorldFactory — single city, 5 districts, all locations, government, public opinion
- Condition parser for data-driven conditional content
- Data-driven body creation (replacing hardcoded `createHumanBody()`)
- NameList.json — full name generation from original XML

**Complexity:** HIGH — data-heavy, automated conversion mitigates manual error risk.

---

### P3 — Character Creation (Founder Questions)

**Goal:** Implement the "Founder Questions" screen where players create their initial character with name, gender, attributes, and difficulty selection.

**Scope:**
- Founder questions UI (React component)
- Attribute distribution system (7 attributes, point allocation with alignment bias)
- Skill initialization
- Difficulty selection (NORMAL, NIGHTMARE, NO_CCS)
- Character persisted into game state
- Navigation: Title → Founder Questions → Base Mode

**Complexity:** MEDIUM — UI + attribute math, well-defined inputs/outputs.

---

### P4 — Base Mode UI (Main Hub)

**Goal:** Build the central hub screen where players manage their organization, assign activities, view squads, and advance the day.

**Scope:**
- Base Mode screen layout (React)
- Squad display and selection
- Member list with activity assignment (limited set: NONE, COMMUNITY_SERVICE, DONATIONS)
- Navigation to: Site Mode (travel), Character Info, Day Advance
- Basic Safe House display (Homeless Shelter as starting base)
- LCS organization state (money, slogan, member list)
- "Wait/Advance Day" button triggering phase progression

**Complexity:** HIGH — central UI with many sub-screens, state coordination.

---

### P5 — Site Mode & Tile Map (Phaser)

**Goal:** Implement squad-based tile map exploration using Phaser.js embedded in the Next.js app. Squad moves through a procedurally generated location.

**Scope:**
- Phaser.js integration with Next.js (dynamic import, canvas mount)
- Tile map renderer (floor, wall, door, stairs, exit tiles)
- Procedural map generation from JSON location definitions (1-2 generators)
- Squad movement (cardinal directions)
- Fog of war (mapped/unmapped tiles)
- Encounter generation (random enemy spawns from encounter tables)
- Alarm/suspicion system (basic: timer, triggered flag)
- Door interaction (locked doors, bashing)
- Exit/escape from site
- Restricted zone detection

**Complexity:** VERY HIGH — Phaser integration is the biggest technical risk.

---

### P6 — Basic Combat System

**Goal:** Implement turn-based two-team combat (Liberals vs Conservatives) triggered during site infiltration.

**Scope:**
- Combat state machine (youFight → theyFight → endOfRound)
- Attack resolution (attack roll vs defense roll, damage calculation)
- Body/health system (blood, body parts, basic organ damage)
- Weapon mechanics (melee + 1-2 ranged weapons)
- Basic AI (target selection, withdrawal checks)
- First aid (end-of-round healing)
- Bleeding system
- Combat UI (React overlay on Phaser scene)
- Death/incapacitation
- Hauling incapacitated allies

**Complexity:** HIGH — core gameplay, many interacting systems.

---

### P7 — Day Cycle & Activity Processing

**Goal:** Implement the full daily phase cycle (BASE → TROUBLE → ACTIVITY → POST_ACTIVITY → ADVANCE_DAY → NEWS → CLEANUP → BASE).

**Scope:**
- Phase state machine execution (async, blocker-aware)
- Activity processing for MVP activities (NONE, COMMUNITY_SERVICE, DONATIONS)
- Heat system basics (per-character heat, daily decay)
- Date/time advancement
- Skill experience gain from activities
- Basic arrest chance for illegal activities
- Hospital recovery (healing over time)

**Complexity:** HIGH — orchestrates all other systems.

---

### P8 — Basic News & Public Opinion

**Goal:** Generate newspaper stories from daily events and show basic public opinion shifts.

**Scope:**
- NewsStory structure and generation for site actions
- Priority/page placement system
- Newspaper display UI (React screen)
- Public opinion per-issue (5-10 core issues for MVP)
- Opinion shift from news stories
- Public mood calculation
- Background liberal influence (basic)

**Complexity:** MEDIUM — well-defined formulas, mostly display logic.

---

### P9 — Save/Load System

**Goal:** Implement browser-based save/load using IndexedDB with JSON serialization.

**Scope:**
- Entity serialization to JSON (GUID-based references)
- IndexedDB storage adapter
- Save trigger (from Base Mode)
- Load from Title Screen
- Auto-save on day advance
- Save file versioning for future migrations

**Complexity:** MEDIUM — serialization is mechanical but must be thorough.

---

### P10 — MVP Integration & Polish

**Goal:** Wire all systems together into a coherent playable loop. Bug fixes, basic balance, UX polish.

**Scope:**
- End-to-end flow verification (create → play → save → load)
- Keyboard hotkey system
- Basic error handling and edge cases
- Performance profiling (Phaser + React interaction)
- Minimal responsive layout
- Deployment to Vercel

**Complexity:** MEDIUM — integration testing and bug fixing.

---

## Dependency Graph

```
P1 (Foundation)
├── P2 (Data Layer)
│   ├── P3 (Character Creation)
│   │   └── P4 (Base Mode)
│   │       ├── P5 (Site Mode) ← Phaser
│   │       │   └── P6 (Combat)
│   │       └── P7 (Day Cycle)
│   │           └── P8 (News)
│   └───────────────────────────────┐
└───────────────────────────────────┴── P9 (Save/Load) → P10 (Polish)
```

## Implementation Order (Waves)

### Wave 1 — Foundation (P1 + P2)
**Theme:** Build the engine before building the game.
- P1: ECS, state management, types, test infra
- P2: JSON data, factories, minimal game content

### Wave 2 — UI Shell (P3 + P4)
**Theme:** Players can create a character and see the hub.
- P3: Founder questions screen
- P4: Base mode with navigation

### Wave 3 — Tactical Core (P5 + P6)
**Theme:** Squad exploration and combat — the game's heart.
- P5: Phaser tile map, movement, encounters
- P6: Turn-based combat, health, weapons

### Wave 4 — Game Loop (P7 + P8)
**Theme:** Days pass, consequences accumulate, news reports.
- P7: Phase cycle, activities, heat
- P8: Newspaper, public opinion

### Wave 5 — Persistence & Ship (P9 + P10)
**Theme:** Save your progress, deploy to the web.
- P9: IndexedDB save/load
- P10: Integration, polish, Vercel deploy

---

## Memory Log

> Append-only. Add entries when milestones complete or context shifts.

### 2026-03-18 — Project Kickoff
- Fresh Next.js 16.2.0 project with Biome, Tailwind 4, TypeScript 5
- No game code yet — only default scaffolding
- GAME_DOCUMENTATION.md contains full original game spec (2360 lines, 30 sections)
- Hoijof Process adopted as development methodology
- MVP roadmap created with 10 milestones in 5 waves
- MVP scope: core loop only (create → mission → combat → day cycle → news → save)
- Deferred to Phase 2+: chase, trials, dating, shopping, elections, CCS, interrogation, portraits

### 2026-03-18 — P1 Foundation Complete
- 9 tasks completed, 55 tests passing across 9 test files
- Implemented: Vitest setup, seeded PRNG (mulberry32), 31 enums + constants, ECS with registry, nested action queue, creature attributes/skills/skill checks with juice modifiers, full type interfaces, Zustand game store with phase machine + date tracking, body/health system with full human anatomy
- Dependencies added: vitest, jsdom, zustand
- Game doc says "30 skills" but actually lists 31 (13+8+10) — test adjusted to 31
- Next: P2 Data Layer (JSON definitions, factories)

### 2026-03-18 — P2 Data Layer Complete
- 10 tasks completed, 152 tests passing across 17 test files (97 new)
- Automated XML→JSON conversion script (`scripts/convert-xml.ts`) converts all 13 original XML data files
- Converted: 114 creatures, 138 items, 37 attacks, 38 locations, 22 laws, 30 crimes, 17 organs, 11 body parts, 5 species, 51 states, 620+ male/female names, 876+ surnames
- GameData loader with typed accessors for all data types
- Condition parser for `LAW:ISSUE:OP:VALUE` strings with AND/OR combinators
- Name generator with 7 gender modes (MALE, FEMALE, NEUTRAL, RANDOM, MALE_BIAS, FEMALE_BIAS, WHITEMALEPATRIARCH)
- Data-driven body creation supporting all 5 species (HUMAN, DOG, TANK, MONSTER, HUMAN_MUTANT)
- Item factory creates weapon/armor/clip/vehicle/loot entities from definitions
- Creature factory creates fully hydrated creatures (attributes, skills, equipment, names, body, age)
- World factory creates nation/city/districts/locations with Government, PublicOpinion, LCS state
- Dependencies added: fast-xml-parser
- Plan counts were off by 1 vs actual XML (comments in XML counted as entries by grep)
- Interface updates: added CrimeDef, extended AttackDef/LawDef/OrganDef/BodyPartDef/SpeciesDef/ArmorDef, changed CreatureInfo.flags to Set<string>, added NO_DESTROY to OrganFlag
- Next: P3 Character Creation (Founder Questions)

### 2026-03-19 — P3 Character Creation Complete
- 12 tasks completed, 198 tests passing across 26 test files (42 new tests)
- Implemented: CreatureOverrides extension (attributes/skills/gender/juice), founderFactory with initializeGame(), TitleScreen, 5-step wizard (Name/Gender/Class/Difficulty/Slogan), FounderQuestions container, GameShell screen router, /game page
- Character class presets: Activist, Politician, Gang Member, Student, Musician, Hacker (all sum to 40 attribute points)
- Custom mode: point-buy with min 1 / max 15 per attribute, 40 total
- Uses FOUNDER creature definition (empty attrs/skills, typeName "Revolutionary")
- Game initialization: WorldFactory + CreatureFactory + Liberal component + starting squad + $200
- React Testing Library added with vitest jsdom setup; vitest config updated for .tsx test files
- Next.js 16 quirk: `ssr: false` requires Client Component — game page uses `"use client"` + `next/dynamic`
- Build fix: excluded LCS_Unity/ from tsconfig, added `as unknown` cast for JSON data imports
- Build fix: ClassStep used strict `Attributes` interface incompatible with `Record<string, number>` — replaced with `AttrName` union + Record
- Screen routing: local React state in GameShell (not Zustand) — simpler, avoids SSR hydration issues
- GenderStep test fix: `/male/i` regex matches "Female" substring — used `/^male$/i` exact match
- Next: P4 Base Mode UI (Main Hub)

### 2026-03-19 — P4 Base Mode UI Complete
- 10 tasks completed, 237 tests passing across 34 test files (39 new tests)
- Implemented: store extension (initGame, setMemberActivity, tick counter), game selectors (7 selectors), BaseMode container, Header, SquadPanel, MenuBar, StatusBar, ActivityModal, MenuOption, GameShell store integration
- Key architecture: `tick` counter in Zustand solves reactivity with mutable ECS components — any ECS mutation increments tick via store action, selectors re-evaluate
- Store holds GUIDs (worldGuid, founderGuid) not entity refs — selectors use registry.getByGuid() to access entities
- `initGame(result)` bridges P3's founderFactory output into the Zustand store (replaces registry, rng, sets GUIDs)
- Selector memoization: selectSquadMembers uses tick-keyed cache to prevent infinite re-render loops from object reference changes
- Store spy fix: lib/store.ts uses self-import pattern so vi.spyOn can intercept getGameStore() calls from useGameStore
- MVP activities: NONE (Lay Low), COMMUNITY_SERVICE, DONATIONS — assignment via modal, effects deferred to P7
- Keyboard handler: W (wait/advance day), A (activate/assign activity), T (travel stub)
- Stub buttons: Equipment, Base Mgmt, Agenda, Save — show "coming soon" in status bar
- Next: P5 Site Mode & Tile Map (Phaser)
