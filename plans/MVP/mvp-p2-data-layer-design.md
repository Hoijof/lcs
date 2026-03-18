# P2 — Data Layer & JSON Definitions — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1 (Foundation)
**Updated:** 2026-03-18 — scope expanded from minimal subset to full game content via automated XML→JSON conversion

---

## Goal

Convert all 13 XML data files from the original Unity game to JSON, build a data loading system, and implement the three factories (World, Creature, Item). After this milestone, the engine can generate a fully populated world with all 115 creature types, 139 items, and 39 locations.

---

## Decisions

- **JSON over XML.** XML parsing in the browser is possible but JSON is native. Convert at build time, not runtime.
- **Full content set.** All 115 creatures, 139 items, 38 attacks, 39 locations — converted automatically from the original Unity XML files in `LCS_Unity/Assets/StreamingAssets/XML/`.
- **Automated XML→JSON conversion script** (`scripts/convert-xml.ts`). Reusable — if upstream XMLs change, re-run to regenerate. Not shipped to browser.
- **JSON files in `/data/` directory**, imported statically. No API routes needed for game definitions.
- **Factories are pure functions**, not classes. They take a definition + registry + RNG and return entities.
- **Full NameList** converted from NameList.xml (all names, not a simplified subset).
- **Data-driven body creation.** Replace hardcoded `createHumanBody()` with `createBody(speciesId)` reading from `body.json`, supporting all 5 species (HUMAN, DOG, TANK, MONSTER, HUMAN_MUTANT).
- **Condition strings stored as-is** in JSON (`"LAW:GUN_CONTROL:<:0"`), parsed at runtime by a condition evaluator.

---

## Architectural Design

### Directory Structure

```
/scripts
  convert-xml.ts        # Build-time XML→JSON converter (reads LCS_Unity XMLs)
/data
  creatures.json        # 115 creature type definitions
  items.json            # 139 item definitions (weapons, armor, clips, vehicles, loot)
  attacks.json          # 38 attack definitions
  locations.json        # 39 location definitions
  laws.json             # 23 laws + 37 crimes + execution methods
  bodies.json           # Organs, body parts, 5 species definitions
  names.json            # Full name lists (first names, surnames)
  nation.json           # States, cities, districts, electoral data
  news.json             # News story templates and major events
  base.json             # Attribute/skill metadata, global variables
  locationGen.json      # Procedural map generation scripts
  portraits.json        # Portrait part definitions
  mapSpecials.json      # Special tile interaction definitions
/engine
  /factories
    creatureFactory.ts  # Generate creatures from definitions
    itemFactory.ts      # Generate items from definitions
    worldFactory.ts     # Generate world, city, locations
    nameGenerator.ts    # Name generation from names.json
  /data
    gameData.ts         # Data loader and typed accessors
    conditionParser.ts  # Parse condition strings (LAW:ISSUE:OP:VALUE)
```

### XML→JSON Conversion Script

`scripts/convert-xml.ts`:
- Reads all 13 XML files from `LCS_Unity/Assets/StreamingAssets/XML/`
- Parses XML using a Node.js XML parser library (e.g., `fast-xml-parser`)
- Maps XML elements to the TypeScript interfaces already defined in `engine/types/interfaces.ts`
- Outputs 13 JSON files to `data/`
- Run via `bun run convert-xml`
- JSON files are checked into git (they ARE the source of truth for the web version)
- XML range values (e.g., `"3-7"`) → JSON `[3, 7]` tuples
- XML repeated elements → JSON arrays
- XML flags → JSON string arrays
- XML condition attributes → stored as raw strings

### JSON Schema Examples

**Creature (matches CreatureDef interface):**
```json
{
  "COP": {
    "typeName": "Police Officer",
    "encounterNames": ["A Police Officer"],
    "alignment": "CONSERVATIVE",
    "gender": "RANDOM",
    "age": "MATURE",
    "species": "HUMAN",
    "money": [20, 40],
    "attributePoints": 40,
    "attributes": { "STRENGTH": [4, 10], "AGILITY": [4, 10] },
    "skills": { "PISTOL": 4, "MARTIAL_ARTS": 2 },
    "weapons": [{ "type": "WEAPON_NIGHTSTICK", "weight": 1 }],
    "armor": "ARMOR_POLICEUNIFORM",
    "flags": ["POLICE", "BRAVE"],
    "stealthDifficulty": "AVERAGE",
    "disguiseDifficulty": "AVERAGE"
  }
}
```

**Item (matches ItemDef interface):**
```json
{
  "WEAPON_REVOLVER_38": {
    "name": ".38 Revolver",
    "shortName": ".38",
    "weapon": {
      "legality": 1,
      "size": 10,
      "bashStrengthMod": 100,
      "defaultClip": "CLIP_38",
      "attacks": ["REVOLVER_FIRE"],
      "flags": ["THREATENING", "TAKE_HOSTAGE"]
    }
  }
}
```

### Factory Contracts

```typescript
// CreatureFactory — generates fully hydrated creature entities
function createCreature(
  defId: string,
  registry: EntityRegistry,
  rng: GameRNG,
  overrides?: Partial<CreatureOverrides>
): Entity
// Components attached: CreatureBase, CreatureInfo, Body, Inventory, Age

// ItemFactory — generates item entities with appropriate sub-components
function createItem(
  defId: string,
  registry: EntityRegistry
): Entity
// Components attached: Weapon and/or Armor and/or Clip and/or Vehicle and/or Loot

// WorldFactory — generates the full game world
function createWorld(
  registry: EntityRegistry,
  rng: GameRNG,
  gameFlag: GameFlag
): { world: Entity, city: Entity, locations: Entity[] }
// World components: Government, Public, LCS, News, Nation
// City components: City (with districts)
// Location components: SiteBase + TroubleSpot/SafeHouse/Shop as applicable
```

### Condition Parser

Evaluates strings like `LAW:GUN_CONTROL:=:2` against current game state.

```typescript
function evaluateCondition(
  condition: string,
  laws: Record<LawType, Alignment>
): boolean
```

Supports operators: `=`, `<`, `>`, `<=`, `>=`
Supports combinators: `&` (AND), `|` (OR)
Supports types: `LAW` (law alignment checks). `VAR` type (game variable checks) is deferred to post-MVP.
Empty/null conditions return `true`.

### Data-Driven Body System

Replace `createHumanBody()` with:
```typescript
function createBody(speciesId: string): Body
```

Reads species, body part, and organ definitions from `bodies.json`. Supports all 5 species from the original game. The existing `Body`, `BodyPart`, and `Organ` interfaces in `body.ts` remain unchanged — only the factory function changes from hardcoded to data-driven.

### GameData Loader

Singleton module (`engine/data/gameData.ts`):
- Statically imports all 13 JSON files (bundled at build time, no async)
- Typed lookup: `getCreatureDef(id)`, `getItemDef(id)`, `getAttackDef(id)`, `getLocationDef(id)`, etc.
- Bulk access: `getAllCreatureDefs()`, `getAllItemDefs()`, etc.
- Returns `undefined` for missing IDs

---

## Testing Strategy

- **Conversion script tests:** Verify XML→JSON output matches expected structure for sample entries (COP creature, WEAPON_REVOLVER_38 item, UNARMED attack)
- **JSON schema validation tests:** All JSON files loadable, all entries have required fields, all IDs unique
- **GameData tests:** Typed lookups return correct data, missing IDs return undefined, count checks (115 creatures, 139 items, etc.)
- **Condition parser tests:** All operators, combinators, empty conditions, edge cases
- **Name generator tests:** Deterministic output for same seed, all gender modes work
- **CreatureFactory tests:** Generate COP — verify components, attributes in valid ranges, equipped weapon/armor, correct flags, deterministic for same seed
- **ItemFactory tests:** Generate revolver — verify weapon component, attack references, body coverage for armor
- **WorldFactory tests:** Generate world — verify city/district/location structure, all 23 laws initialized, public opinion initialized
- **Body refactor tests:** `createBody("HUMAN")` produces equivalent structure to current `createHumanBody()`
- Target: all factories tested with deterministic seeds for reproducibility
