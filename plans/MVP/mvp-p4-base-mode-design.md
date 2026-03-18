# P4 — Base Mode UI (Main Hub) — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1, P2, P3

---

## Goal

Build the central hub screen — the player's home base. From here, players manage their organization, assign member activities, view squads, select travel destinations, and advance the day.

---

## Decisions

- **React-only** — all menu/management UI is React, not Phaser.
- **Single-page layout** with swappable panels (members, map, character info, base management).
- **Terminal aesthetic** — dark background, monospace font, colored text. Matching LCS's text-heavy heritage.
- **Keyboard navigation** — number keys and letter hotkeys for menu items, matching original game.
- **Minimal activity set for MVP** — NONE (lay low), COMMUNITY_SERVICE, DONATIONS only. Full activity list in Phase 2+.
- **Location map** — simple text-based list of districts/locations (no graphical map in MVP).

---

## Architectural Design

### Screen Layout

```
┌─────────────────────────────────────────────────────┐
│ LIBERAL CRIME SQUAD — [Slogan]        $[Money]      │
│ [Date] — Day [N]                                    │
├─────────────────────────────────────────────────────┤
│ [S] Squad Actions   [A] Activate Liberals           │
│ [B] Manage Base     [E] Equipment                   │
│ [V] View Agenda     [W] Wait (Advance Day)          │
│ [T] Travel          [X] Save Game                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Active Squad: [Squad Name]                         │
│  Members:                                           │
│    1. [Name] — [Activity] — [Status]               │
│    2. [Name] — [Activity] — [Status]               │
│                                                     │
│  Location: [Current Base Name]                      │
│  Heat: [Low/Medium/High]                            │
│                                                     │
├─────────────────────────────────────────────────────┤
│ > [Action prompt / status messages]                 │
└─────────────────────────────────────────────────────┘
```

### Component Structure

```
/ui
  /screens
    BaseMode.tsx              # Main hub container
    /base
      Header.tsx              # Org name, money, date
      MenuBar.tsx             # Action hotkeys
      SquadPanel.tsx          # Active squad members
      MemberList.tsx          # All members with activities
      LocationList.tsx        # Travel destinations
      CharacterInfo.tsx       # Individual member detail
      BaseMgmt.tsx            # Safe house management
      StatusBar.tsx           # Bottom status messages
  /common
    KeyboardHandler.tsx       # Global keyboard event router
    TextPanel.tsx             # Reusable text display panel
    MenuOption.tsx            # Hotkey + label button
```

### Navigation Map (from Base Mode)

| Key | Action | Target |
|-----|--------|--------|
| S | Squad actions | Squad management sub-menu |
| A | Activate liberals | Member activity assignment |
| B | Manage base | Base management panel |
| T | Travel | Location selection → Site Mode (P5) |
| V | View agenda | Government/laws overview (stub for MVP) |
| W | Wait | Advance day (triggers P7 day cycle) |
| X | Save | Save game (P9, stub for MVP) |
| 1-6 | Select member | Character info panel |

### State Bindings

| UI Element | Store State |
|-----------|-------------|
| Money display | `lcs.money` |
| Date | `gameState.date` |
| Squad members | `lcs.squads[activeSquadIndex].members` |
| Member activities | `entity.getComponent('Liberal').activity` |
| Base heat | `entity.getComponent('SafeHouse').heat` |
| Location list | `registry.getByType('location')` |

### Activity Assignment (MVP Subset)

| Activity | Effect | Arrest Risk |
|----------|--------|-------------|
| NONE | Lay low, heat decays faster | None |
| COMMUNITY_SERVICE | +public opinion (tiny), +PERSUASION XP | None |
| DONATIONS | +income ($10-50/day based on PERSUASION) | None |

---

## Testing Strategy

- **Component tests**: Each panel renders with mock store data
- **Keyboard tests**: Hotkeys trigger correct navigation/actions
- **Integration test**: Advance day button triggers phase cycle (stub — actual logic in P7)
- **State binding tests**: UI updates when store changes
