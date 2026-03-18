# P7 — Day Cycle & Activity Processing — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P4 (Base Mode)

---

## Goal

Implement the full daily phase cycle. When the player hits "Wait" in Base Mode, the game processes all member activities, resolves consequences, advances the date, and generates news. This is the system that makes the game *advance*.

---

## Decisions

- **Async phase processing** — each phase runs sequentially, some produce blocker actions (e.g., news display).
- **MVP phase subset**: BASE → TROUBLE → ACTIVITY → POST_ACTIVITY → ADVANCE_DAY → NEWS → DAILY_CLEANUP → BASE. CCS and ELECTIONS phases are stubs.
- **Three MVP activities only**: NONE (lay low), COMMUNITY_SERVICE, DONATIONS.
- **Heat system basic**: per-character heat, decays 1/day when free, increases with crimes.
- **No arrest processing in MVP** — arrest chance exists but is 0 for legal activities. Actual arrest/trial flow in Phase 2.

---

## Architectural Design

### Phase Processor

```typescript
async function processDayCycle(store: GameStore): Promise<void> {
  // Phase order
  await processPhase(GamePhase.TROUBLE, store)    // Active squads at trouble spots
  await processPhase(GamePhase.ACTIVITY, store)   // Daily activities
  await processPhase(GamePhase.POST_ACTIVITY, store)  // Consequences
  // CCS phase — stub
  // ELECTIONS phase — stub
  await processPhase(GamePhase.ADVANCE_DAY, store)    // Date + daily events
  await processPhase(GamePhase.NEWS, store)            // News generation (blocker)
  await processPhase(GamePhase.DAILY_CLEANUP, store)   // Cleanup
}
```

### Activity Processors

```typescript
// NONE — lay low
function processNone(liberal: Liberal): void {
  // Heat decays 2x faster
}

// COMMUNITY_SERVICE
function processCommunityService(liberal: Liberal, rng: GameRNG): ActivityResult {
  // PERSUASION check (EASY)
  // Success: +1 background liberal influence on random issue
  // Always: gain PERSUASION XP (max(5, 10 - level))
  return { skillXP: { PERSUASION: xp }, publicOpinionShift: shift }
}

// DONATIONS
function processDonations(liberal: Liberal, rng: GameRNG): ActivityResult {
  // PERSUASION check determines income
  // Base: $10 + random(skill * 5)
  // Returns income amount
  return { income: amount, skillXP: { PERSUASION: xp } }
}
```

### ADVANCE_DAY Processing

1. Increment date (day → month → year rollover)
2. Heat decay: each character loses 1 heat point
3. Hospital healing: wounded characters recover (1 blood/day)
4. Safe house heat calculation (sum of member heat / 10)
5. Age birthdays (increment age annually)
6. Monthly: rent payment for safe houses

### DAILY_CLEANUP

1. Remove dead non-persistent entities
2. Clear temporary combat flags
3. Reset daily counters

### Files

```
/engine
  /systems
    dayCycle.ts          # Phase orchestrator
    activityProcessor.ts # Process each activity type
    heatSystem.ts        # Heat calculation and decay
    healingSystem.ts     # Hospital/clinic recovery
    timeSystem.ts        # Date advancement, monthly events
```

---

## Testing Strategy

- **Unit tests**: Each activity processor produces correct results (income, XP, opinion shifts)
- **Heat tests**: Decay rates, safe house heat aggregation
- **Phase order test**: Phases execute in correct sequence
- **Date test**: Day/month/year rollover, monthly triggers
- **Integration test**: Full day cycle from Wait button press to return to Base Mode
- Target: ~15-20 tests
