# P5 — Site Mode & Tile Map (Phaser) — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1, P2, P4

---

## Goal

Implement squad-based tile map exploration using Phaser.js. This is the game's tactical core — players move their squad through a procedurally generated location, encountering enemies, interacting with doors, and triggering events.

---

## Decisions

- **Phaser 3 for tile rendering only.** All overlays (combat UI, dialogue, menus) remain React components positioned over the Phaser canvas.
- **Dynamic import Phaser** — it's client-only, avoid SSR issues with Next.js.
- **Simplified tileset for MVP** — colored rectangles with icons, not sprite art. 8 tile types: floor (indoor/outdoor), wall, door (open/closed/locked), stairs, exit, special.
- **Procedural generation only** — no TMX map support in MVP. Simple room+corridor algorithm.
- **MVP locations**: Police Station, Crack House, Public Park — enough variety to test encounters, locked doors, and open spaces.
- **Fog of war** — unmapped tiles are black, mapped tiles visible. Line-of-sight not implemented (just visited = mapped).
- **Encounter generation** — weighted random from location's encounter table when entering new tiles.

---

## Architectural Design

### Phaser Integration

```
/app/game/page.tsx
  └── <GameCanvas />            # Mounts Phaser game instance
      └── SiteScene              # Phaser Scene for tile map
          ├── TileMapRenderer    # Draws tiles from Entity data
          ├── SquadMarker        # Player position indicator
          └── NPCMarker          # Enemy/NPC position indicators

/ui/screens/SiteMode.tsx         # React overlay
  ├── SiteActionMenu             # Move/Fight/Talk/Loot/Use buttons
  ├── SiteMessageLog             # Scrolling action log
  ├── EncounterDisplay           # Who's here
  └── MiniMap                    # Overview (optional MVP)
```

### Map Data Model

```typescript
interface SiteMap {
  floors: TileBase[][][]        // [floor][y][x]
  width: number
  height: number
  floorCount: number
  squadPosition: { x: number, y: number, floor: number }
  encounters: Entity[]          // NPCs on current tile
}
```

### Tile Visual Mapping (MVP)

| Tile | Color | Icon |
|------|-------|------|
| FLOOR_INDOOR | #333 | — |
| FLOOR_OUTDOOR | #1a3a1a | — |
| WALL | #666 | ■ |
| DOOR_CLOSED | #964B00 | ⬜ |
| DOOR_OPEN | #333 | ░ |
| DOOR_LOCKED | #8B0000 | 🔒 |
| STAIRS_UP | #333 | ▲ |
| STAIRS_DOWN | #333 | ▼ |
| EXIT | #006600 | ✕ |
| SPECIAL | #FFD700 | ★ |
| UNMAPPED | #000 | — |
| SQUAD | — | 🟢 |
| ENEMY | — | 🔴 |

### Procedural Map Generation (MVP)

Algorithm: Binary Space Partition (BSP) rooms connected by corridors.

1. Start with full floor rectangle
2. Recursively split into rooms (min 4×4, max 8×8)
3. Connect rooms with 1-tile corridors
4. Place doors at room entrances (30% locked)
5. Place stairs at random room (multi-floor locations)
6. Place exit tile at map edge
7. Place special tiles per location definition
8. Mark restricted zones per location definition

### Player Actions

| Action | Key | Condition | Effect |
|--------|-----|-----------|--------|
| Move N/S/E/W | Arrow keys / WASD | Target tile walkable | Move squad |
| Wait | Space | Always | Time passes, new encounters possible |
| Fight | F | Enemies present | Enter combat (P6) |
| Talk | T | NPCs present | Placeholder in MVP |
| Loot | G | Loot on tile | Pick up items |
| Use | U | Special tile | Interact with special |
| Graffiti | R | Has spray can | Tag wall (adds siteCrime) |
| Exit | E | On exit tile | Leave site |

### Encounter System

```typescript
function generateEncounter(
  location: LocationDef,
  rng: GameRNG,
  alarmTriggered: boolean
): Entity[] {
  // 1. Base encounter chance from location
  // 2. Higher chance if alarm triggered
  // 3. Roll weighted random from encounter table
  // 4. Create creatures via CreatureFactory
  // 5. Return array of NPC entities
}
```

### Alarm & Suspicion

| Variable | Starting | Effect |
|----------|---------|--------|
| suspicionTimer | 0 | Increases with suspicious actions, door picking, combat |
| alarmTriggered | false | Set when timer exceeds threshold or combat starts with armed enemies |
| siteCrime | 0 | Accumulated criminal actions — tracked for news stories |

---

## Testing Strategy

- **Phaser tests** are hard to unit test — test the data layer instead:
  - Map generation produces valid walkable paths from entrance to exit
  - Encounter generation respects weights and conditions
  - Tile walkability rules match spec
  - Door lock/unlock state transitions
- **React overlay tests**: Action menu shows correct options per context
- **Integration test**: Move → encounter → combat trigger → return to base
- **Manual testing**: Visual verification of Phaser rendering
