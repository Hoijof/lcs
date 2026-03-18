# P1 — Project Foundation & Engine Core — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** Nothing (first milestone)

---

## Goal

Establish the TypeScript game engine foundation: Entity-Component System, state management, phase state machine, action queue, all enumerations/constants, and testing infrastructure. No UI — pure engine.

---

## Decisions

- **State management: Zustand** over Redux. Lighter, less boilerplate, better for game state that mutates frequently. Single `useGameStore` with slices.
- **ECS is data-oriented, not class-based.** Entities are plain objects with a GUID and a `Map<string, Component>`. Components are typed interfaces, not class instances. This avoids prototype chain issues in serialization.
- **Action queue uses async generators** instead of callbacks. Cleaner for the blocker/pause pattern the original uses.
- **Vitest for testing** — fast, TypeScript-native, compatible with Next.js.
- **No Phaser yet** — that's P5. This milestone is pure TypeScript engine code.
- **Seeded PRNG** using a simple mulberry32 implementation. Required for reproducible gameplay and future replay/test determinism.

---

## Architectural Design

### Directory Structure

```
/engine
  /ecs
    entity.ts            # Entity type + factory
    component.ts         # Component base type
    registry.ts          # Global entity registry (Map<number, Entity>)
  /core
    masterController.ts  # Zustand store: phase machine, action queue, global refs
    actionQueue.ts       # Nested action queue with blocker support
    random.ts            # Seeded PRNG
  /types
    enums.ts             # All enumerations (Alignment, GamePhase, CreatureFlag, etc.)
    constants.ts         # MAXATTRIBUTE, JUICEMIN, JUICEMAX, STARTYEAR, etc.
    interfaces.ts        # Component interfaces (CreatureBase, CreatureInfo, Body, etc.)
  /components
    creatureBase.ts      # Attribute/skill logic, juice modifiers, skill checks
    creatureInfo.ts      # Identity, gender, alignment, flags
    body.ts              # Health/damage model, body parts, organs
    liberal.ts           # Player member status, activity, squad assignment
    criminalRecord.ts    # Crime tracking (three-dictionary model)
    inventory.ts         # Equipment slots
    itemBase.ts          # Weapon, Armor, Clip, Loot, Vehicle components
    siteBase.ts          # Location base properties
    safeHouse.ts         # Safe house state
    tileBase.ts          # Tile properties (floor, wall, door, special)
/lib
  store.ts               # Zustand store initialization + hooks
/tests
  /engine
    entity.test.ts
    actionQueue.test.ts
    skillCheck.test.ts
    random.test.ts
```

### Entity Type

```typescript
interface Entity {
  guid: number
  type: EntityType          // "creature" | "item" | "location" | "city" | "world"
  def: string               // Definition key (e.g., "COP", "WEAPON_REVOLVER_38")
  persistent: boolean
  components: Map<string, Component>
}
```

### Game Phase State Machine

```
Phases: BASE → TROUBLE → ACTIVITY → POST_ACTIVITY → CCS → ELECTIONS → ADVANCE_DAY → NEWS → DAILY_CLEANUP → BASE

MVP implements: BASE → TROUBLE → ACTIVITY → POST_ACTIVITY → ADVANCE_DAY → NEWS → DAILY_CLEANUP → BASE
(CCS and ELECTIONS deferred to Phase 3)
```

### Action Queue

```typescript
interface ActionNode {
  id: string
  execute: () => Promise<void> | void
  children: ActionNode[]
  blocker: boolean           // Pauses queue for user input
  description: string
}
```

### Skill Check Formula

```
roll = attributeValue + floor(skillLevel / 2) + random(0, skillLevel)
success = roll >= difficultyValue
```

### Attribute Modifier Pipeline

```
finalValue = ((base * preMultiplier) + linearModifier) * postMultiplier
```

Sources: juice level, blood loss, organ damage, paralysis, equipment.

---

## Testing Strategy

- **Unit tests** for: Entity CRUD, component attach/detach, skill check math, juice modifier calculations, PRNG determinism, action queue sequencing
- **No integration or UI tests** in this milestone
- Target: 100% coverage on skill check and attribute modifier logic
- Seeded PRNG tests verify identical output for identical seeds

---

## Key Enumerations to Implement

From GAME_DOCUMENTATION.md Section 28 + scattered throughout:

1. `Alignment` (-2 to +2)
2. `EntityType` (creature, item, location, city, world)
3. `GamePhase` (9 phases)
4. `GameFlag` (NORMAL, NIGHTMARE, ACTIVE_CCS, NO_CCS)
5. `Attribute` (7: HEART, WISDOM, HEALTH, STRENGTH, AGILITY, INTELLIGENCE, CHARISMA)
6. `Skill` (30 skills by category)
7. `SkillFlag` (TRAINED_ONLY, LEARN_FROM_RECRUITMENT, SPECIALTY)
8. `Difficulty` (12 levels: AUTOMATIC through IMPOSSIBLE)
9. `CreatureFlag` (29 flags)
10. `LiberalStatus` (ACTIVE, SLEEPER, HOSPITAL, JAIL_*, AWAY, DEAD)
11. `Activity` (all activity types)
12. `CrimeType` (37 crimes)
13. `DamageType` (BRUISE, TEAR, CUT, BURN, SHOOT, MUSIC, PERSUASION)
14. `FireState` (NONE, START, PEAK, END, DEBRIS)
15. `SiegeEscalation` (POLICE, NATIONAL_GUARD, TANKS, BOMBERS)
16. `Investment` (safe house bitfield flags)
17. `ResponseType` (POLICE, MERC, AGENT, etc.)
18. `Gender` (NEUTRAL, MALE, FEMALE, etc.)
19. `Species` (HUMAN, HUMAN_MUTANT, DOG, TANK, MONSTER)
20. `BodyPartFlag` (GRASP, WALK, LIMB, CORE, HEAD)
21. `OrganFlag` (VITAL, SMALL, VISION, etc.)
22. `FloorType` (INDOOR, OUTDOOR, PATH, STAIRS_UP, STAIRS_DOWN, EXIT)
23. `GraffitiType` (NONE, LCS, GNG, CCS)
24. `TileSpecialType` (all 20+ special tile types)
25. `RecruitType` (NORMAL, LOVE_SLAVE, ENLIGHTENED)
26. `InterrogationTactic` (bitfield: CONVERT, RESTRAIN, ASSAULT, etc.)
27. `LawType` (23 political issues)
28. `ViewType` (political views/issues)
29. `NewsStoryType` (28 story types)
30. `SiteActionType` (28 site actions)
