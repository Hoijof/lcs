# P2 — Data Layer & JSON Definitions — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1 (Foundation)

---

## Goal

Convert the game's XML data schemas to JSON, build the data loading system, and implement the three factories (World, Creature, Item) for a minimal-but-functional subset of game content. After this milestone, the engine can generate a playable world with NPCs and items.

---

## Decisions

- **JSON over XML.** XML parsing in the browser is possible but JSON is native. Convert at design time, not runtime.
- **Minimal content set for MVP.** Only 5-10 creature types, 10-15 items, 3-5 locations. Full content in Phase 4.
- **JSON files in `/data/` directory**, imported statically. No API routes needed for game definitions.
- **Factories are pure functions**, not classes. They take a definition + registry + RNG and return entities.
- **Name generation** from a simplified NameList (100 first names per gender + 100 surnames).
- **Location definitions include encounter tables** with weights and conditions (simplified conditions for MVP).

---

## Architectural Design

### Directory Structure

```
/data
  creatures.json        # 5-10 creature type definitions
  items.json            # 10-15 item definitions (weapons, armor, loot)
  locations.json        # 3-5 location definitions
  attacks.json          # Attack definitions for MVP weapons
  laws.json             # 23 law definitions with initial alignment
  bodies.json           # Body/organ/species definitions
  names.json            # Name lists (first names, surnames)
/engine
  /factories
    creatureFactory.ts   # Generate creatures from definitions
    itemFactory.ts       # Generate items from definitions
    worldFactory.ts      # Generate world, city, locations
  /data
    gameData.ts          # Data loader and accessor
    conditionParser.ts   # Parse condition strings (LAW:ISSUE:OP:VALUE)
```

### MVP Creature Types (10)

| ID | Name | Alignment | Notes |
|----|------|-----------|-------|
| WORKER | Worker | MODERATE | Generic civilian |
| COP | Police Officer | CONSERVATIVE | Police encounters |
| SWAT | SWAT Officer | CONSERVATIVE | High-security response |
| GANGMEMBER | Gang Member | LIBERAL | Crack house |
| THUG | Thug | CONSERVATIVE | Generic hostile |
| JUDGE | Judge | MODERATE | Courthouse |
| SCIENTIST | Scientist | LIBERAL | Lab encounters |
| YOURFIRSTRECRUIT | Your First Recruit | LIBERAL | Tutorial NPC |
| SECURITYGUARD | Security Guard | CONSERVATIVE | Generic security |
| YOURFOUNDER | Your Founder | LIBERAL | Player character template |

### MVP Items (15)

**Weapons (6):** WEAPON_KNIFE, WEAPON_CROWBAR, WEAPON_REVOLVER_38, WEAPON_SEMIPISTOL_9MM, WEAPON_BASEBALLBAT, WEAPON_SPRAYCAN
**Armor (5):** ARMOR_CLOTHES, ARMOR_CHEAPSUIT, ARMOR_TRENCHCOAT, ARMOR_WORKCLOTHES, ARMOR_OVERALLS
**Clips (2):** CLIP_38, CLIP_9
**Loot (2):** LOOT_CHEAPJEWELERY, LOOT_CELLPHONE

### MVP Locations (5)

| ID | District | Has TroubleSpot | Has Shop |
|----|----------|-----------------|----------|
| RESIDENTIAL_SHELTER | Industrial | No (starting base) | No |
| GOVERNMENT_POLICE_STATION | Downtown | Yes | No |
| RESIDENTIAL_APARTMENT | University | No (rentable base) | No |
| BUSINESS_CRACKHOUSE | Industrial | Yes | Yes (buy weapons) |
| OUTDOOR_PUBLICPARK | University | Yes (light) | No |

### MVP Attacks (8)

UNARMED, KNIFE_SLASH, BLUNT_HIT, CROWBAR_STRIKE, REVOLVER_FIRE, PISTOL_FIRE, BITE, SPRAYPAINT

### JSON Schema Example (Creature)

```json
{
  "WORKER": {
    "typeName": "Worker",
    "encounterNames": ["A Worker"],
    "alignment": "MODERATE",
    "gender": "RANDOM",
    "age": "YOUNGADULT",
    "species": "HUMAN",
    "money": [20, 40],
    "attributePoints": 40,
    "attributes": { "HEART": [1, 8], "WISDOM": [1, 8] },
    "skills": {},
    "weapons": [],
    "armor": "ARMOR_WORKCLOTHES",
    "flags": [],
    "stealthDifficulty": "EASY",
    "disguiseDifficulty": "EASY"
  }
}
```

### Factory Contracts

```typescript
// CreatureFactory
function createCreature(
  def: string,
  registry: EntityRegistry,
  rng: GameRNG,
  overrides?: Partial<CreatureOverrides>
): Entity

// ItemFactory
function createItem(
  def: string,
  registry: EntityRegistry
): Entity

// WorldFactory
function createWorld(
  registry: EntityRegistry,
  rng: GameRNG,
  gameFlag: GameFlag
): { world: Entity, city: Entity, locations: Entity[] }
```

### Condition Parser

Evaluates strings like `LAW:GUN_CONTROL:=:2` against current game state.

```typescript
function evaluateCondition(condition: string, laws: Map<LawType, Alignment>): boolean
```

---

## Testing Strategy

- **Unit tests** for: each factory produces valid entities with correct components, condition parser evaluates correctly, name generation produces valid names
- **Snapshot tests** for: JSON schema validation (all required fields present)
- **Integration test**: WorldFactory creates a world → CreatureFactory spawns NPCs at locations → entities resolve correctly
- Target: all factories tested with deterministic seeds for reproducibility
