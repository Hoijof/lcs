# P1 — Project Foundation & Engine Core — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL... use superpowers:executing-plans to implement this plan task-by-task.

**Design Doc:** `plans/MVP/mvp-p1-foundation-design.md`
**Status:** DONE

---

## Task 1: Testing Infrastructure & Project Structure

**Files:** Create `vitest.config.ts`, `engine/`, `lib/`, `tests/`

### Step 1: Write the failing tests

```typescript
// tests/engine/setup.test.ts
import { describe, it, expect } from 'vitest'

describe('Test infrastructure', () => {
  it('vitest runs', () => {
    expect(1 + 1).toBe(2)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bunx vitest run
```

**Expected:** Command fails (vitest not installed).

### Step 3: Write the implementation

1. Install vitest: `bun add -d vitest @testing-library/react @testing-library/jest-dom jsdom`
2. Create `vitest.config.ts` with jsdom environment
3. Create directory structure:
   - `engine/ecs/`
   - `engine/core/`
   - `engine/types/`
   - `engine/components/`
   - `lib/`
   - `tests/engine/`
4. Add `"test": "vitest run"` to package.json scripts

### Step 4: Run tests to verify they pass

```bash
bun run test
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add vitest and project directory structure"
```

---

## Task 2: Seeded PRNG

**Files:** Create `engine/core/random.ts`, `tests/engine/random.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/random.test.ts
import { describe, it, expect } from 'vitest'
import { GameRNG } from '@/engine/core/random'

describe('GameRNG', () => {
  it('produces deterministic output for same seed', () => {
    const rng1 = new GameRNG(12345)
    const rng2 = new GameRNG(12345)
    const results1 = Array.from({ length: 10 }, () => rng1.next())
    const results2 = Array.from({ length: 10 }, () => rng2.next())
    expect(results1).toEqual(results2)
  })

  it('random(n) returns 0 to n-1', () => {
    const rng = new GameRNG(42)
    for (let i = 0; i < 100; i++) {
      const val = rng.random(10)
      expect(val).toBeGreaterThanOrEqual(0)
      expect(val).toBeLessThan(10)
    }
  })

  it('random(0) returns 0', () => {
    const rng = new GameRNG(42)
    expect(rng.random(0)).toBe(0)
  })

  it('different seeds produce different output', () => {
    const rng1 = new GameRNG(1)
    const rng2 = new GameRNG(2)
    const results1 = Array.from({ length: 10 }, () => rng1.next())
    const results2 = Array.from({ length: 10 }, () => rng2.next())
    expect(results1).not.toEqual(results2)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/random.test.ts
```

**Expected:** Cannot resolve `@/engine/core/random`.

### Step 3: Write the implementation

Implement mulberry32 PRNG in `engine/core/random.ts`:
- `constructor(seed: number)`
- `next(): number` — returns float [0, 1)
- `random(n: number): number` — returns int [0, n)
- `randomRange(min: number, max: number): number` — returns int [min, max]

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/random.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add seeded PRNG (mulberry32)"
```

---

## Task 3: Enumerations & Constants

**Files:** Create `engine/types/enums.ts`, `engine/types/constants.ts`, `tests/engine/enums.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/enums.test.ts
import { describe, it, expect } from 'vitest'
import { Alignment, Attribute, Skill, Difficulty, GamePhase } from '@/engine/types/enums'
import { MAXATTRIBUTE, JUICEMIN, JUICEMAX, STARTYEAR, DIFFICULTY_VALUES } from '@/engine/types/constants'

describe('Enumerations', () => {
  it('Alignment has correct numeric values', () => {
    expect(Alignment.ARCHCONSERVATIVE).toBe(-2)
    expect(Alignment.MODERATE).toBe(0)
    expect(Alignment.ELITE_LIBERAL).toBe(2)
  })

  it('has all 7 attributes', () => {
    const attrs = Object.values(Attribute).filter(v => typeof v === 'string')
    expect(attrs).toHaveLength(7)
  })

  it('has all 30 skills', () => {
    const skills = Object.values(Skill).filter(v => typeof v === 'string')
    expect(skills).toHaveLength(30)
  })

  it('difficulty values are ordered', () => {
    expect(DIFFICULTY_VALUES[Difficulty.EASY]).toBeLessThan(DIFFICULTY_VALUES[Difficulty.HARD])
    expect(DIFFICULTY_VALUES[Difficulty.HARD]).toBeLessThan(DIFFICULTY_VALUES[Difficulty.IMPOSSIBLE])
  })

  it('has 9 game phases', () => {
    const phases = Object.values(GamePhase).filter(v => typeof v === 'string')
    expect(phases).toHaveLength(9)
  })
})

describe('Constants', () => {
  it('has correct global values', () => {
    expect(MAXATTRIBUTE).toBe(99)
    expect(JUICEMIN).toBe(-50)
    expect(JUICEMAX).toBe(1000)
    expect(STARTYEAR).toBe(2017)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/enums.test.ts
```

**Expected:** Cannot resolve `@/engine/types/enums`.

### Step 3: Write the implementation

Implement all 30 enumerations listed in the design doc:
- `engine/types/enums.ts` — all enum definitions
- `engine/types/constants.ts` — MAXATTRIBUTE, JUICEMIN, JUICEMAX, STARTYEAR, FUTUREYEAR, DIFFICULTY_VALUES map

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/enums.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add all enumerations and constants"
```

---

## Task 4: Entity-Component System

**Files:** Create `engine/ecs/entity.ts`, `engine/ecs/component.ts`, `engine/ecs/registry.ts`, `tests/engine/entity.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/entity.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createEntity, EntityRegistry } from '@/engine/ecs/entity'
import { EntityType } from '@/engine/types/enums'

describe('Entity', () => {
  let registry: EntityRegistry

  beforeEach(() => {
    registry = new EntityRegistry()
  })

  it('creates entity with unique GUID', () => {
    const e1 = registry.createEntity(EntityType.CREATURE, 'COP')
    const e2 = registry.createEntity(EntityType.CREATURE, 'THUG')
    expect(e1.guid).not.toBe(e2.guid)
  })

  it('attaches and retrieves components', () => {
    const entity = registry.createEntity(EntityType.CREATURE, 'COP')
    const component = { type: 'CreatureBase', health: 100 }
    entity.setComponent('CreatureBase', component)
    expect(entity.getComponent('CreatureBase')).toBe(component)
    expect(entity.hasComponent('CreatureBase')).toBe(true)
  })

  it('removes components', () => {
    const entity = registry.createEntity(EntityType.CREATURE, 'COP')
    entity.setComponent('CreatureBase', { type: 'CreatureBase' })
    entity.removeComponent('CreatureBase')
    expect(entity.hasComponent('CreatureBase')).toBe(false)
  })

  it('registry tracks persistent entities', () => {
    const entity = registry.createEntity(EntityType.CREATURE, 'COP')
    registry.persist(entity)
    expect(registry.getPersistent()).toContain(entity)
    registry.depersist(entity)
    expect(registry.getPersistent()).not.toContain(entity)
  })

  it('registry finds entities by type', () => {
    registry.createEntity(EntityType.CREATURE, 'COP')
    registry.createEntity(EntityType.ITEM, 'WEAPON_KNIFE')
    registry.createEntity(EntityType.CREATURE, 'THUG')
    const creatures = registry.getByType(EntityType.CREATURE)
    expect(creatures).toHaveLength(2)
  })

  it('registry looks up entity by GUID', () => {
    const entity = registry.createEntity(EntityType.CREATURE, 'COP')
    expect(registry.getByGuid(entity.guid)).toBe(entity)
    expect(registry.getByGuid(999999)).toBeUndefined()
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/entity.test.ts
```

### Step 3: Write the implementation

- `engine/ecs/entity.ts`: Entity interface + factory, component get/set/has/remove methods
- `engine/ecs/registry.ts`: EntityRegistry class with GUID counter, persistent set, type index, GUID lookup

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/entity.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add Entity-Component System and registry"
```

---

## Task 5: Action Queue System

**Files:** Create `engine/core/actionQueue.ts`, `tests/engine/actionQueue.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/actionQueue.test.ts
import { describe, it, expect, vi } from 'vitest'
import { ActionQueue } from '@/engine/core/actionQueue'

describe('ActionQueue', () => {
  it('executes actions in FIFO order', async () => {
    const queue = new ActionQueue()
    const order: number[] = []
    queue.enqueue({ id: 'a', execute: () => { order.push(1) }, description: 'first' })
    queue.enqueue({ id: 'b', execute: () => { order.push(2) }, description: 'second' })
    await queue.processAll()
    expect(order).toEqual([1, 2])
  })

  it('supports nested sub-queues', async () => {
    const queue = new ActionQueue()
    const order: number[] = []
    queue.enqueue({
      id: 'parent',
      execute: () => { order.push(1) },
      description: 'parent',
      children: [
        { id: 'child1', execute: () => { order.push(2) }, description: 'child1' },
        { id: 'child2', execute: () => { order.push(3) }, description: 'child2' },
      ]
    })
    queue.enqueue({ id: 'after', execute: () => { order.push(4) }, description: 'after' })
    await queue.processAll()
    expect(order).toEqual([1, 2, 3, 4])
  })

  it('pauses on blocker actions', async () => {
    const queue = new ActionQueue()
    const order: number[] = []
    queue.enqueue({ id: 'a', execute: () => { order.push(1) }, description: 'first' })
    queue.enqueue({ id: 'b', execute: () => { order.push(2) }, description: 'blocker', blocker: true })
    queue.enqueue({ id: 'c', execute: () => { order.push(3) }, description: 'third' })

    await queue.doNextAction()
    expect(order).toEqual([1])

    await queue.doNextAction() // hits blocker
    expect(order).toEqual([1, 2])
    expect(queue.isBlocked()).toBe(true)

    queue.unblock()
    await queue.doNextAction()
    expect(order).toEqual([1, 2, 3])
  })

  it('reports empty when drained', async () => {
    const queue = new ActionQueue()
    queue.enqueue({ id: 'a', execute: () => {}, description: 'only' })
    await queue.processAll()
    expect(queue.isEmpty()).toBe(true)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/actionQueue.test.ts
```

### Step 3: Write the implementation

`engine/core/actionQueue.ts`:
- `ActionNode` interface with id, execute, children, blocker, description
- `ActionQueue` class: enqueue, doNextAction, processAll, isBlocked, unblock, isEmpty
- Child nodes inserted after parent in queue when parent executes

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/actionQueue.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add nested action queue system"
```

---

## Task 6: Creature Component — Attributes, Skills, Skill Checks

**Files:** Create `engine/components/creatureBase.ts`, `tests/engine/creatureBase.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/creatureBase.test.ts
import { describe, it, expect } from 'vitest'
import { createCreatureBase, skillCheck, getJuiceModifier, getModifiedAttribute } from '@/engine/components/creatureBase'
import { Attribute, Skill, Difficulty } from '@/engine/types/enums'
import { DIFFICULTY_VALUES } from '@/engine/types/constants'
import { GameRNG } from '@/engine/core/random'

describe('CreatureBase', () => {
  it('creates with default attribute values', () => {
    const base = createCreatureBase()
    expect(base.attributes[Attribute.HEART]).toBeDefined()
    expect(base.attributes[Attribute.STRENGTH]).toBeDefined()
    expect(Object.keys(base.attributes)).toHaveLength(7)
  })

  it('creates with all 30 skills at 0', () => {
    const base = createCreatureBase()
    expect(Object.keys(base.skills)).toHaveLength(30)
    for (const level of Object.values(base.skills)) {
      expect(level).toBe(0)
    }
  })

  it('juice defaults to 0', () => {
    const base = createCreatureBase()
    expect(base.juice).toBe(0)
  })
})

describe('Juice Modifiers', () => {
  it('juice -50 reduces stats to minimum', () => {
    const mod = getJuiceModifier(-50)
    expect(mod.cap).toBeLessThanOrEqual(1)
  })

  it('juice 500+ gives +4 and 1.4x multiplier', () => {
    const mod = getJuiceModifier(500)
    expect(mod.bonus).toBe(4)
    expect(mod.multiplier).toBeCloseTo(1.4)
  })

  it('juice 1000+ gives +6 and 1.5x multiplier', () => {
    const mod = getJuiceModifier(1000)
    expect(mod.bonus).toBe(6)
    expect(mod.multiplier).toBeCloseTo(1.5)
  })
})

describe('Skill Checks', () => {
  it('roll formula: attr + floor(skill/2) + random(0, skill)', () => {
    const rng = new GameRNG(42)
    const result = skillCheck(
      { attributeValue: 10, skillLevel: 6, difficulty: Difficulty.AVERAGE },
      rng
    )
    // attr(10) + floor(6/2)=3 + random(0,6) vs AVERAGE(7)
    expect(typeof result.roll).toBe('number')
    expect(typeof result.success).toBe('boolean')
    expect(result.roll).toBeGreaterThanOrEqual(13) // min: 10 + 3 + 0
    expect(result.roll).toBeLessThanOrEqual(19)    // max: 10 + 3 + 6
  })

  it('AUTOMATIC difficulty always succeeds', () => {
    const rng = new GameRNG(1)
    for (let i = 0; i < 20; i++) {
      const result = skillCheck(
        { attributeValue: 1, skillLevel: 0, difficulty: Difficulty.AUTOMATIC },
        rng
      )
      expect(result.success).toBe(true)
    }
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/creatureBase.test.ts
```

### Step 3: Write the implementation

`engine/components/creatureBase.ts`:
- `CreatureBase` interface: attributes map, skills map, juice, skillXP map
- `createCreatureBase()` factory
- `getJuiceModifier(juice)` — returns { bonus, multiplier, cap } per juice table
- `getModifiedAttribute(base, attribute, juice, modifiers)` — three-stage pipeline
- `skillCheck({ attributeValue, skillLevel, difficulty }, rng)` — returns { roll, success }
- `gainSkillXP(base, skill, amount)` — XP tracking and level-up thresholds

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/creatureBase.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add creature attributes, skills, and skill check system"
```

---

## Task 7: Component Interfaces (Type Definitions)

**Files:** Create `engine/types/interfaces.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/interfaces.test.ts
import { describe, it, expect } from 'vitest'
import type {
  CreatureBase, CreatureInfo, Body, Liberal, CriminalRecord,
  Inventory, ItemBase, Weapon, Armor,
  SiteBase, SafeHouse, TileBase,
  Squad, LCSState, NewsStory
} from '@/engine/types/interfaces'

describe('Type definitions compile', () => {
  it('CreatureInfo has required fields', () => {
    const info: CreatureInfo = {
      givenName: 'John',
      surname: 'Doe',
      alias: '',
      typeName: 'Liberal',
      encounterName: 'Liberal',
      alignment: 1,
      genderLiberal: 'MALE',
      genderConservative: 'MALE',
      flags: new Set(),
      workLocation: null,
    }
    expect(info.givenName).toBe('John')
  })

  it('Squad has required fields', () => {
    const squad: Squad = {
      name: 'Alpha',
      members: [],
      homeBase: null,
      target: null,
    }
    expect(squad.name).toBe('Alpha')
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/interfaces.test.ts
```

### Step 3: Write the implementation

`engine/types/interfaces.ts` — Full interface definitions for:
- **Creature:** CreatureBase, CreatureInfo, Body, BodyPart, Organ, Liberal, CriminalRecord, Dating, Hostage, Inventory, Age
- **Item:** ItemBase, Weapon, Armor, Clip, Loot, Vehicle
- **Location:** SiteBase, TroubleSpot, SafeHouse, TileBase, TileDoor, TileFloor, TileWall, TileSpecial
- **World:** Squad, LCSState, Government, PublicOpinion, NewsStory, Nation, City
- **Data:** CreatureDef, ItemDef, LocationDef, AttackDef, LawDef, BodyDef

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/interfaces.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add all component and data type interfaces"
```

---

## Task 8: Zustand Game Store (MasterController)

**Files:** Create `engine/core/masterController.ts`, `lib/store.ts`, `tests/engine/masterController.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/masterController.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createGameStore } from '@/engine/core/masterController'
import { GamePhase, GameFlag } from '@/engine/types/enums'

describe('MasterController', () => {
  it('initializes in BASE phase', () => {
    const store = createGameStore()
    expect(store.getState().phase).toBe(GamePhase.BASE)
  })

  it('advances phases in correct order', () => {
    const store = createGameStore()
    store.getState().advancePhase()
    expect(store.getState().phase).toBe(GamePhase.TROUBLE)
    store.getState().advancePhase()
    expect(store.getState().phase).toBe(GamePhase.ACTIVITY)
  })

  it('wraps from DAILY_CLEANUP back to BASE', () => {
    const store = createGameStore()
    const state = store.getState()
    // Advance through all phases
    for (let i = 0; i < 9; i++) {
      state.advancePhase()
    }
    expect(store.getState().phase).toBe(GamePhase.BASE)
  })

  it('tracks game date starting at STARTYEAR', () => {
    const store = createGameStore()
    const date = store.getState().date
    expect(date.year).toBe(2017)
    expect(date.month).toBe(1)
    expect(date.day).toBe(1)
  })

  it('supports game flags', () => {
    const store = createGameStore()
    expect(store.getState().gameFlag).toBe(GameFlag.NORMAL)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/masterController.test.ts
```

### Step 3: Write the implementation

Install Zustand: `bun add zustand`

`engine/core/masterController.ts`:
- `GameState` interface: phase, date, gameFlag, entityRegistry, actionQueue, rng
- `createGameStore()` factory returning vanilla Zustand store
- `advancePhase()` — cycles through GamePhase enum
- `advanceDay()` — increments date
- Global accessors: getLCS, getGovernment, getPublic, getNation

`lib/store.ts`:
- React hook wrapper: `useGameStore`

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/masterController.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add Zustand game store (MasterController)"
```

---

## Task 9: Body & Health System Types

**Files:** Create `engine/components/body.ts`, `tests/engine/body.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/body.test.ts
import { describe, it, expect } from 'vitest'
import { createHumanBody, canWalk, canGrasp, canSee, isAlive } from '@/engine/components/body'

describe('Body', () => {
  it('creates human body with correct part hierarchy', () => {
    const body = createHumanBody()
    expect(body.parts).toHaveLength(6) // HEAD, TORSO, LEFT_ARM, RIGHT_ARM, LEFT_LEG, RIGHT_LEG
    expect(body.blood).toBe(100)
    expect(body.alive).toBe(true)
  })

  it('head has brain and eyes', () => {
    const body = createHumanBody()
    const head = body.parts.find(p => p.name === 'HEAD')
    expect(head).toBeDefined()
    const organNames = head!.organs.map(o => o.name)
    expect(organNames).toContain('Brain')
    expect(organNames.filter(n => n === 'Eye')).toHaveLength(2)
  })

  it('torso has vital organs', () => {
    const body = createHumanBody()
    const torso = body.parts.find(p => p.name === 'TORSO')
    const organNames = torso!.organs.map(o => o.name)
    expect(organNames).toContain('Heart')
    expect(organNames).toContain('Liver')
  })

  it('canWalk requires functional legs', () => {
    const body = createHumanBody()
    expect(canWalk(body)).toBe(true)
  })

  it('canGrasp requires functional arms', () => {
    const body = createHumanBody()
    expect(canGrasp(body)).toBe(true)
  })

  it('canSee requires at least one eye', () => {
    const body = createHumanBody()
    expect(canSee(body)).toBe(true)
  })

  it('death at 0 blood', () => {
    const body = createHumanBody()
    body.blood = 0
    body.alive = false
    expect(isAlive(body)).toBe(false)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/body.test.ts
```

### Step 3: Write the implementation

`engine/components/body.ts`:
- `Body` type (blood, alive, badlyHurt, parts array)
- `BodyPart` type (name, size, severAmount, organs, flags, severed)
- `Organ` type (name, bleed, maxHealth, currentHealth, flags, damaged)
- `createHumanBody()` — full human anatomy from Section 11
- Health check functions: `canWalk`, `canGrasp`, `canSee`, `isAlive`, `isIncapacitated`

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/body.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p1): add body and health system"
```

---

## Summary

| Task | Description | Files |
|------|-------------|-------|
| 1 | Testing infrastructure + directory structure | vitest.config.ts, dirs |
| 2 | Seeded PRNG | engine/core/random.ts |
| 3 | All enumerations + constants | engine/types/enums.ts, constants.ts |
| 4 | Entity-Component System | engine/ecs/entity.ts, registry.ts |
| 5 | Action queue system | engine/core/actionQueue.ts |
| 6 | Creature attributes, skills, skill checks | engine/components/creatureBase.ts |
| 7 | All component/data type interfaces | engine/types/interfaces.ts |
| 8 | Zustand game store (MasterController) | engine/core/masterController.ts, lib/store.ts |
| 9 | Body & health system | engine/components/body.ts |

**Total tasks:** 9
**Estimated test count:** ~35-40 tests
