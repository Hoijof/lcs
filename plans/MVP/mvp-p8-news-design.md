# P8 — Basic News & Public Opinion — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P7 (Day Cycle)

---

## Goal

Generate newspaper stories from daily events and display them. Implement the public opinion system so player actions have measurable impact on the political landscape.

---

## Decisions

- **MVP news subset**: SQUAD_SITE stories (from site missions) + random major events. Full 28 story types in Phase 2+.
- **Simplified newspaper UI** — single-page display with headline, story text, and page number. No multi-page browsing in MVP.
- **10 core political issues for MVP**: GUN_CONTROL, POLICE, FREE_SPEECH, DRUGS, IMMIGRATION, LABOR, TAX, GAY, DEATH_PENALTY, PRIVACY. Full 23 in Phase 2+.
- **No Guardian special editions** — deferred to Phase 2.
- **Background influence system active** but simplified (no sleeper contributions in MVP).

---

## Architectural Design

### News Generation Pipeline

```
Events from day
  → filter significant events (siteCrime > 0, combat occurred, etc.)
  → create NewsStory objects
  → calculate priority and page placement
  → sort by priority
  → generate headline and body text
  → calculate opinion impact
  → apply opinion shifts
  → display to player (blocker action)
```

### Public Opinion Model

```typescript
interface PublicState {
  publicOpinion: Record<ViewType, number>      // -100 to 100 per issue
  publicInterest: Record<ViewType, number>     // 0-100 per issue
  backgroundInfluence: Record<ViewType, number> // accumulated, decays 66%/month
  publicMood: number                            // average of all opinions (0-100)
}
```

### Opinion Shift Formula (from Section 16)

```
finalPower = basePower × (1 + interest/50)

If LCS responsible (affect=1):
  Scale by LCS reputation vs issue popularity

If anonymous (affect=0):
  Direct power application

Apply to publicOpinion[issue], clamped to [-100, 100]
Interest increases on non-drift changes
```

### Monthly Drift (from Section 16)

```
conservativePower = 200 - AM_RADIO_opinion - CABLE_NEWS_opinion
liberalPower = backgroundInfluence + sleeperContributions (0 in MVP)

balance = liberalPower - conservativePower ± random(400) - 200

if balance < -50: opinion decreases
if balance > +50: opinion increases
else: ±1 random
```

### Newspaper UI

```
┌──────────────────────────────────────────────────┐
│           THE LIBERAL GUARDIAN                    │
│           [Date]                                 │
├──────────────────────────────────────────────────┤
│                                                  │
│  PAGE [N]                                        │
│                                                  │
│  [HEADLINE IN CAPS]                              │
│                                                  │
│  [Story body text - 3-5 sentences describing     │
│   what happened, referencing location, crimes,   │
│   and consequences]                              │
│                                                  │
│  [If LCS responsible: "The Liberal Crime Squad   │
│   claimed responsibility for the incident."]     │
│                                                  │
├──────────────────────────────────────────────────┤
│  PUBLIC MOOD: [===████████===] [65%]             │
│                                                  │
│  [Enter] Continue                                │
└──────────────────────────────────────────────────┘
```

### Files

```
/engine
  /systems
    newsGenerator.ts       # Create stories from events
    publicOpinion.ts       # Opinion shifts, drift, interest
    headlineGenerator.ts   # Generate headline/body text
/ui
  /screens
    NewspaperScreen.tsx    # Newspaper display
```

---

## Testing Strategy

- **Unit tests**: Priority/page calculation, opinion shift formula, monthly drift, interest scaling
- **News tests**: Site events produce correct story types, priority matches crime level
- **Integration test**: Site mission → news story → opinion shift → public mood change
- Target: ~15-20 tests
