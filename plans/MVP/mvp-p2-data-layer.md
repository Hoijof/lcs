# P2 — Data Layer & JSON Definitions — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL... use superpowers:executing-plans to implement this plan task-by-task.

**Design Doc:** `plans/MVP/mvp-p2-data-layer-design.md`
**Status:** TODO

---

## Task 1: JSON Data Files — Creatures & Items

**Files:** Create `data/creatures.json`, `data/items.json`, `data/attacks.json`

### Step 1: Write the failing tests

```typescript
// tests/engine/data/jsonSchemas.test.ts
import { describe, it, expect } from 'vitest'
import creatures from '@/data/creatures.json'
import items from '@/data/items.json'
import attacks from '@/data/attacks.json'

describe('creatures.json', () => {
  it('has at least 5 creature definitions', () => {
    expect(Object.keys(creatures).length).toBeGreaterThanOrEqual(5)
  })

  it('each creature has required fields', () => {
    for (const [id, def] of Object.entries(creatures)) {
      expect(def).toHaveProperty('typeName')
      expect(def).toHaveProperty('alignment')
      expect(def).toHaveProperty('gender')
      expect(def).toHaveProperty('species')
      expect(def).toHaveProperty('attributePoints')
    }
  })

  it('COP has POLICE flag', () => {
    expect(creatures.COP.flags).toContain('POLICE')
  })
})

describe('items.json', () => {
  it('has at least 10 item definitions', () => {
    expect(Object.keys(items).length).toBeGreaterThanOrEqual(10)
  })

  it('WEAPON_REVOLVER_38 has weapon data', () => {
    expect(items.WEAPON_REVOLVER_38).toHaveProperty('weapon')
    expect(items.WEAPON_REVOLVER_38.weapon).toHaveProperty('attacks')
  })

  it('ARMOR_CLOTHES has armor data', () => {
    expect(items.ARMOR_CLOTHES).toHaveProperty('armor')
  })
})

describe('attacks.json', () => {
  it('has UNARMED attack', () => {
    expect(attacks.UNARMED).toBeDefined()
    expect(attacks.UNARMED).toHaveProperty('skill')
    expect(attacks.UNARMED).toHaveProperty('damageType')
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/data/jsonSchemas.test.ts
```

**Expected:** Cannot resolve JSON files (don't exist yet).

### Step 3: Write the implementation

Create JSON files matching schemas from GAME_DOCUMENTATION.md Sections 5, 23, 26:
- `data/creatures.json`: 10 creature types (WORKER, COP, SWAT, GANGMEMBER, THUG, JUDGE, SCIENTIST, YOURFIRSTRECRUIT, SECURITYGUARD, YOURFOUNDER)
- `data/items.json`: 15 items (6 weapons, 5 armor, 2 clips, 2 loot)
- `data/attacks.json`: 8 attack definitions

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/data/jsonSchemas.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add JSON data files for creatures, items, and attacks"
```

---

## Task 2: JSON Data Files — Locations, Laws, Bodies, Names

**Files:** Create `data/locations.json`, `data/laws.json`, `data/bodies.json`, `data/names.json`

### Step 1: Write the failing tests

```typescript
// tests/engine/data/jsonSchemas2.test.ts
import { describe, it, expect } from 'vitest'
import locations from '@/data/locations.json'
import laws from '@/data/laws.json'
import bodies from '@/data/bodies.json'
import names from '@/data/names.json'

describe('locations.json', () => {
  it('has at least 3 locations', () => {
    expect(Object.keys(locations).length).toBeGreaterThanOrEqual(3)
  })

  it('RESIDENTIAL_SHELTER exists as starting base', () => {
    expect(locations.RESIDENTIAL_SHELTER).toBeDefined()
  })

  it('GOVERNMENT_POLICE_STATION has encounters', () => {
    expect(locations.GOVERNMENT_POLICE_STATION.trouble).toBeDefined()
    expect(locations.GOVERNMENT_POLICE_STATION.trouble.encounters.length).toBeGreaterThan(0)
  })
})

describe('laws.json', () => {
  it('has all 23 law types', () => {
    expect(Object.keys(laws.laws)).toHaveLength(23)
  })

  it('each law has a view reference', () => {
    for (const [id, law] of Object.entries(laws.laws)) {
      expect(law).toHaveProperty('view')
    }
  })
})

describe('bodies.json', () => {
  it('has HUMAN species', () => {
    expect(bodies.species.HUMAN).toBeDefined()
    expect(bodies.species.HUMAN.parts.length).toBeGreaterThanOrEqual(6)
  })
})

describe('names.json', () => {
  it('has male and female first names', () => {
    expect(names.firstNamesMale.length).toBeGreaterThan(0)
    expect(names.firstNamesFemale.length).toBeGreaterThan(0)
  })

  it('has surnames', () => {
    expect(names.surnames.length).toBeGreaterThan(0)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/data/jsonSchemas2.test.ts
```

### Step 3: Write the implementation

- `data/locations.json`: 5 location definitions with encounter tables, loot, maps
- `data/laws.json`: All 23 laws with initial alignments + crime definitions (37 crimes)
- `data/bodies.json`: HUMAN species with full body part/organ hierarchy
- `data/names.json`: 100+ first names per gender, 100+ surnames

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/data/jsonSchemas2.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add JSON data for locations, laws, bodies, and names"
```

---

## Task 3: GameData Loader

**Files:** Create `engine/data/gameData.ts`, `tests/engine/data/gameData.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/data/gameData.test.ts
import { describe, it, expect } from 'vitest'
import { GameData } from '@/engine/data/gameData'

describe('GameData', () => {
  it('loads all creature definitions', () => {
    const data = new GameData()
    expect(data.getCreatureDef('COP')).toBeDefined()
    expect(data.getCreatureDef('COP').typeName).toBe('Police Officer')
  })

  it('loads all item definitions', () => {
    const data = new GameData()
    expect(data.getItemDef('WEAPON_KNIFE')).toBeDefined()
    expect(data.getItemDef('ARMOR_CLOTHES')).toBeDefined()
  })

  it('loads location definitions', () => {
    const data = new GameData()
    expect(data.getLocationDef('RESIDENTIAL_SHELTER')).toBeDefined()
  })

  it('loads attack definitions', () => {
    const data = new GameData()
    expect(data.getAttackDef('UNARMED')).toBeDefined()
  })

  it('returns undefined for unknown definitions', () => {
    const data = new GameData()
    expect(data.getCreatureDef('NONEXISTENT')).toBeUndefined()
  })

  it('getAllCreatureDefs returns all entries', () => {
    const data = new GameData()
    const all = data.getAllCreatureDefs()
    expect(Object.keys(all).length).toBeGreaterThanOrEqual(5)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/data/gameData.test.ts
```

### Step 3: Write the implementation

`engine/data/gameData.ts`:
- Imports all JSON files
- Provides typed accessors: `getCreatureDef(id)`, `getItemDef(id)`, `getLocationDef(id)`, `getAttackDef(id)`, `getLawDef(id)`, `getBodyDef(species)`
- Provides bulk accessors: `getAllCreatureDefs()`, `getAllItemDefs()`, etc.
- Singleton pattern or instantiated once in store

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/data/gameData.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add GameData loader with typed accessors"
```

---

## Task 4: Condition Parser

**Files:** Create `engine/data/conditionParser.ts`, `tests/engine/data/conditionParser.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/data/conditionParser.test.ts
import { describe, it, expect } from 'vitest'
import { evaluateCondition } from '@/engine/data/conditionParser'
import { LawType, Alignment } from '@/engine/types/enums'

describe('Condition Parser', () => {
  const laws = new Map<LawType, Alignment>([
    [LawType.GUN_CONTROL, Alignment.MODERATE],
    [LawType.FREE_SPEECH, Alignment.LIBERAL],
    [LawType.DEATH_PENALTY, Alignment.CONSERVATIVE],
  ])

  it('evaluates equality', () => {
    expect(evaluateCondition('LAW:GUN_CONTROL:=:0', laws)).toBe(true)
    expect(evaluateCondition('LAW:GUN_CONTROL:=:1', laws)).toBe(false)
  })

  it('evaluates greater than', () => {
    expect(evaluateCondition('LAW:FREE_SPEECH:>:0', laws)).toBe(true)
    expect(evaluateCondition('LAW:FREE_SPEECH:>:1', laws)).toBe(false)
  })

  it('evaluates less than', () => {
    expect(evaluateCondition('LAW:DEATH_PENALTY:<:0', laws)).toBe(true)
    expect(evaluateCondition('LAW:DEATH_PENALTY:<:-2', laws)).toBe(false)
  })

  it('returns true for empty/null conditions', () => {
    expect(evaluateCondition('', laws)).toBe(true)
    expect(evaluateCondition(null as any, laws)).toBe(true)
  })

  it('handles AND conditions', () => {
    expect(evaluateCondition('LAW:GUN_CONTROL:=:0&LAW:FREE_SPEECH:>:0', laws)).toBe(true)
    expect(evaluateCondition('LAW:GUN_CONTROL:=:1&LAW:FREE_SPEECH:>:0', laws)).toBe(false)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/data/conditionParser.test.ts
```

### Step 3: Write the implementation

`engine/data/conditionParser.ts`:
- Parse condition string format: `LAW:ISSUE:OPERATOR:VALUE`
- Support operators: `=`, `<`, `>`, `<=`, `>=`
- Support combinators: `&` (AND), `|` (OR)
- Return boolean result

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/data/conditionParser.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add condition parser for data-driven content"
```

---

## Task 5: Name Generator

**Files:** Create `engine/factories/nameGenerator.ts`, `tests/engine/factories/nameGenerator.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/factories/nameGenerator.test.ts
import { describe, it, expect } from 'vitest'
import { generateName } from '@/engine/factories/nameGenerator'
import { GameRNG } from '@/engine/core/random'

describe('Name Generator', () => {
  it('generates male names', () => {
    const rng = new GameRNG(42)
    const name = generateName('MALE', rng)
    expect(name.givenName).toBeTruthy()
    expect(name.surname).toBeTruthy()
  })

  it('generates female names', () => {
    const rng = new GameRNG(42)
    const name = generateName('FEMALE', rng)
    expect(name.givenName).toBeTruthy()
    expect(name.surname).toBeTruthy()
  })

  it('deterministic for same seed', () => {
    const name1 = generateName('MALE', new GameRNG(123))
    const name2 = generateName('MALE', new GameRNG(123))
    expect(name1).toEqual(name2)
  })

  it('RANDOM gender picks male or female', () => {
    const rng = new GameRNG(42)
    const name = generateName('RANDOM', rng)
    expect(name.givenName).toBeTruthy()
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/factories/nameGenerator.test.ts
```

### Step 3: Write the implementation

`engine/factories/nameGenerator.ts`:
- Load names from `data/names.json`
- `generateName(gender, rng)` → `{ givenName, surname }`
- Handle RANDOM, MALE_BIAS, FEMALE_BIAS genders

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/factories/nameGenerator.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add name generator"
```

---

## Task 6: Item Factory

**Files:** Create `engine/factories/itemFactory.ts`, `tests/engine/factories/itemFactory.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/factories/itemFactory.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createItem } from '@/engine/factories/itemFactory'
import { EntityRegistry } from '@/engine/ecs/entity'

describe('ItemFactory', () => {
  let registry: EntityRegistry

  beforeEach(() => {
    registry = new EntityRegistry()
  })

  it('creates a weapon entity', () => {
    const knife = createItem('WEAPON_KNIFE', registry)
    expect(knife.type).toBe('item')
    expect(knife.def).toBe('WEAPON_KNIFE')
    expect(knife.hasComponent('Weapon')).toBe(true)
  })

  it('creates an armor entity', () => {
    const clothes = createItem('ARMOR_CLOTHES', registry)
    expect(clothes.hasComponent('Armor')).toBe(true)
  })

  it('creates a clip entity', () => {
    const clip = createItem('CLIP_38', registry)
    expect(clip.hasComponent('Clip')).toBe(true)
  })

  it('weapon has attack references', () => {
    const revolver = createItem('WEAPON_REVOLVER_38', registry)
    const weapon = revolver.getComponent('Weapon')
    expect(weapon.attacks.length).toBeGreaterThan(0)
  })

  it('armor has body coverage', () => {
    const suit = createItem('ARMOR_CHEAPSUIT', registry)
    const armor = suit.getComponent('Armor')
    expect(armor.bodyCovering).toBeDefined()
  })

  it('registers entity in registry', () => {
    const item = createItem('WEAPON_KNIFE', registry)
    expect(registry.getByGuid(item.guid)).toBe(item)
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/factories/itemFactory.test.ts
```

### Step 3: Write the implementation

`engine/factories/itemFactory.ts`:
- `createItem(defId, registry)` → Entity with appropriate components (Weapon, Armor, Clip, Loot, Vehicle)
- Reads definition from GameData
- Creates entity, attaches typed components based on definition fields
- Handles weapon legality, armor quality, clip ammo count

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/factories/itemFactory.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add item factory"
```

---

## Task 7: Creature Factory

**Files:** Create `engine/factories/creatureFactory.ts`, `tests/engine/factories/creatureFactory.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/factories/creatureFactory.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createCreature } from '@/engine/factories/creatureFactory'
import { EntityRegistry } from '@/engine/ecs/entity'
import { GameRNG } from '@/engine/core/random'
import { Alignment } from '@/engine/types/enums'

describe('CreatureFactory', () => {
  let registry: EntityRegistry
  let rng: GameRNG

  beforeEach(() => {
    registry = new EntityRegistry()
    rng = new GameRNG(42)
  })

  it('creates a creature entity', () => {
    const cop = createCreature('COP', registry, rng)
    expect(cop.type).toBe('creature')
    expect(cop.def).toBe('COP')
    expect(cop.hasComponent('CreatureBase')).toBe(true)
    expect(cop.hasComponent('CreatureInfo')).toBe(true)
    expect(cop.hasComponent('Body')).toBe(true)
    expect(cop.hasComponent('Inventory')).toBe(true)
  })

  it('distributes attributes within ranges', () => {
    const cop = createCreature('COP', registry, rng)
    const base = cop.getComponent('CreatureBase')
    for (const val of Object.values(base.attributes)) {
      expect(val).toBeGreaterThanOrEqual(1)
      expect(val).toBeLessThanOrEqual(99)
    }
  })

  it('assigns correct alignment', () => {
    const cop = createCreature('COP', registry, rng)
    const info = cop.getComponent('CreatureInfo')
    expect(info.alignment).toBe(Alignment.CONSERVATIVE)
  })

  it('generates a name', () => {
    const cop = createCreature('COP', registry, rng)
    const info = cop.getComponent('CreatureInfo')
    expect(info.givenName).toBeTruthy()
    expect(info.surname).toBeTruthy()
  })

  it('equips default weapon and armor', () => {
    const cop = createCreature('COP', registry, rng)
    const inv = cop.getComponent('Inventory')
    // COP should have a weapon (nightstick or revolver based on def)
    expect(inv.equippedWeapon).toBeDefined()
  })

  it('sets creature flags from definition', () => {
    const cop = createCreature('COP', registry, rng)
    const info = cop.getComponent('CreatureInfo')
    expect(info.flags.has('POLICE')).toBe(true)
  })

  it('creates human body', () => {
    const cop = createCreature('COP', registry, rng)
    const body = cop.getComponent('Body')
    expect(body.blood).toBe(100)
    expect(body.alive).toBe(true)
  })

  it('deterministic for same seed', () => {
    const cop1 = createCreature('COP', new EntityRegistry(), new GameRNG(123))
    const cop2 = createCreature('COP', new EntityRegistry(), new GameRNG(123))
    const info1 = cop1.getComponent('CreatureInfo')
    const info2 = cop2.getComponent('CreatureInfo')
    expect(info1.givenName).toBe(info2.givenName)
    expect(info1.surname).toBe(info2.surname)
  })

  it('supports name/attribute overrides for player character', () => {
    const founder = createCreature('YOURFOUNDER', registry, rng, {
      givenName: 'Alex',
      surname: 'Smith',
    })
    const info = founder.getComponent('CreatureInfo')
    expect(info.givenName).toBe('Alex')
    expect(info.surname).toBe('Smith')
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/factories/creatureFactory.test.ts
```

### Step 3: Write the implementation

`engine/factories/creatureFactory.ts`:
- `createCreature(defId, registry, rng, overrides?)` → Entity
- Reads CreatureDef from GameData
- Creates entity with: CreatureBase, CreatureInfo, Body, Inventory, Age
- Attribute distribution: minimum from def ranges → remaining points distributed with alignment bias
- Name generation via nameGenerator
- Equipment creation via itemFactory
- Flag assignment from definition

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/factories/creatureFactory.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add creature factory"
```

---

## Task 8: World Factory

**Files:** Create `engine/factories/worldFactory.ts`, `tests/engine/factories/worldFactory.test.ts`

### Step 1: Write the failing tests

```typescript
// tests/engine/factories/worldFactory.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { createWorld } from '@/engine/factories/worldFactory'
import { EntityRegistry } from '@/engine/ecs/entity'
import { GameRNG } from '@/engine/core/random'
import { GameFlag, Alignment, LawType } from '@/engine/types/enums'

describe('WorldFactory', () => {
  let registry: EntityRegistry
  let rng: GameRNG

  beforeEach(() => {
    registry = new EntityRegistry()
    rng = new GameRNG(42)
  })

  it('creates a world entity', () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL)
    expect(world.type).toBe('world')
  })

  it('creates a city', () => {
    const { city } = createWorld(registry, rng, GameFlag.NORMAL)
    expect(city.type).toBe('city')
    expect(city.hasComponent('City')).toBe(true)
  })

  it('creates locations', () => {
    const { locations } = createWorld(registry, rng, GameFlag.NORMAL)
    expect(locations.length).toBeGreaterThanOrEqual(3)
  })

  it('has homeless shelter as starting base', () => {
    const { locations } = createWorld(registry, rng, GameFlag.NORMAL)
    const shelter = locations.find(l => l.def === 'RESIDENTIAL_SHELTER')
    expect(shelter).toBeDefined()
  })

  it('initializes government with all 23 laws', () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL)
    const gov = world.getComponent('Government')
    expect(Object.keys(gov.laws)).toHaveLength(23)
  })

  it('initializes public opinion for all issues', () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL)
    const pub = world.getComponent('Public')
    expect(pub.publicOpinion).toBeDefined()
  })

  it('initializes LCS organization', () => {
    const { world } = createWorld(registry, rng, GameFlag.NORMAL)
    const lcs = world.getComponent('LCS')
    expect(lcs.money).toBeDefined()
    expect(lcs.squads).toEqual([])
  })
})
```

### Step 2: Run tests to verify they fail

```bash
bun run test -- tests/engine/factories/worldFactory.test.ts
```

### Step 3: Write the implementation

`engine/factories/worldFactory.ts`:
- `createWorld(registry, rng, gameFlag)` → `{ world, city, locations }`
- Creates world entity with: Government, Public, LCS, News, Nation
- Creates city entity with: City component, district references
- Creates location entities with: SiteBase, TroubleSpot (if applicable), SafeHouse (if applicable), Shop (if applicable)
- Initializes all 23 laws at starting alignments
- Initializes public opinion (neutral starting values)
- LCS starts with $200, empty squads

### Step 4: Run tests to verify they pass

```bash
bun run test -- tests/engine/factories/worldFactory.test.ts
```

### Step 5: Atomic Commit

```bash
git commit -m "feat(p2): add world factory with government, public opinion, and LCS initialization"
```

---

## Summary

| Task | Description | Files |
|------|-------------|-------|
| 1 | Creature/item/attack JSON data | data/*.json |
| 2 | Location/law/body/name JSON data | data/*.json |
| 3 | GameData loader | engine/data/gameData.ts |
| 4 | Condition parser | engine/data/conditionParser.ts |
| 5 | Name generator | engine/factories/nameGenerator.ts |
| 6 | Item factory | engine/factories/itemFactory.ts |
| 7 | Creature factory | engine/factories/creatureFactory.ts |
| 8 | World factory | engine/factories/worldFactory.ts |

**Total tasks:** 8
**Estimated test count:** ~40-50 tests
