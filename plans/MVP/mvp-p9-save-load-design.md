# P9 — Save/Load System — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1-P8

---

## Goal

Implement browser-based save/load using IndexedDB. Players can save from Base Mode and load from the Title Screen.

---

## Decisions

- **IndexedDB** via `idb` library — structured storage, handles large game states, works offline.
- **JSON serialization** — all entities serialize to JSON with GUID-based references.
- **Single save slot for MVP** — multiple slots in Phase 2+.
- **Auto-save on day advance** — player always has a recent save.
- **Save versioning** — schema version number for future migrations.
- **Entity reference resolution** — entities store GUID references, restored by lookup after deserialization.

---

## Architectural Design

### Save Format

```typescript
interface SaveFile {
  version: number                    // Schema version for migrations
  timestamp: string                  // ISO date of save
  gameState: {
    date: GameDate
    phase: GamePhase
    gameFlag: GameFlag
    rngSeed: number                  // Current RNG state for determinism
  }
  entities: SerializedEntity[]       // All persistent entities
}

interface SerializedEntity {
  guid: number
  type: EntityType
  def: string
  components: Record<string, unknown>  // Component data as plain objects
}
```

### Save/Load Flow

**Save:**
1. Collect all persistent entities from registry
2. Serialize each entity + components to plain objects
3. Replace Entity references with GUIDs
4. Bundle with game state metadata
5. Write to IndexedDB

**Load:**
1. Read from IndexedDB
2. Run version migrations if needed
3. Create EntityRegistry
4. Deserialize entities and components
5. Resolve GUID references to live Entity objects
6. Restore game state (date, phase, flags)
7. Transition to Base Mode

### Files

```
/engine
  /persistence
    serializer.ts         # Entity → JSON, JSON → Entity
    saveManager.ts        # IndexedDB read/write via idb
    migrations.ts         # Version migration functions
/lib
  db.ts                   # IndexedDB setup (idb wrapper)
```

---

## Testing Strategy

- **Round-trip test**: Serialize → deserialize → compare (all entity types)
- **Reference resolution test**: Entity A references Entity B by GUID → restored correctly
- **Migration test**: Old save format → current format
- **IndexedDB tests**: Using fake-indexeddb for Vitest
- Target: ~10-15 tests
