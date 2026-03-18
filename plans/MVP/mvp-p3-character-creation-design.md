# P3 — Character Creation (Founder Questions) — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1 (Foundation), P2 (Data Layer)

---

## Goal

Implement the "Founder Questions" screen — the first interactive screen players see after the title. Players name their character, choose gender, set base attributes, select difficulty, and begin the game.

---

## Decisions

- **React-only UI** — no Phaser needed for this screen.
- **Step-by-step wizard** — one question per step, matching the original game flow.
- **Attribute allocation** — give players the original point-buy system: 40 attribute points distributed across 7 attributes with min/max bounds per attribute.
- **Keyboard-first interaction** — number keys for selections, Enter to confirm, matching original game UX.
- **Tailwind for styling** — terminal/retro aesthetic with monospace font, dark background, green/white text.

---

## Architectural Design

### Screen Flow

```
Title Screen (New Game button)
  → Step 1: Enter character name (first + last)
  → Step 2: Choose gender (Male / Female / Non-binary)
  → Step 3: Choose character class (preset attribute distributions)
     Options: Activist, Politician, Gang Member, Student, etc.
     OR custom point allocation
  → Step 4: Choose difficulty (Normal / Nightmare / No CCS)
  → Step 5: Enter LCS slogan
  → [Game Initialization]
  → Base Mode
```

### Component Structure

```
/app
  /game
    page.tsx               # Main game page (mounts game UI)
/ui
  /screens
    TitleScreen.tsx         # New Game / Load Game
    FounderQuestions.tsx    # Wizard container
    /founder
      NameStep.tsx         # Name entry
      GenderStep.tsx       # Gender selection
      ClassStep.tsx        # Preset or custom attributes
      DifficultyStep.tsx   # Game difficulty
      SloganStep.tsx       # LCS slogan
```

### Character Classes (Presets)

| Class | HEART | WIS | HEALTH | STR | AGI | INT | CHA | Starting Skill |
|-------|-------|-----|--------|-----|-----|-----|-----|---------------|
| Activist | 8 | 2 | 5 | 4 | 5 | 6 | 10 | PERSUASION 4 |
| Politician | 4 | 6 | 4 | 3 | 3 | 8 | 12 | LAW 4 |
| Gang Member | 6 | 3 | 7 | 8 | 7 | 4 | 5 | STREET_SENSE 4 |
| Student | 7 | 3 | 4 | 3 | 4 | 10 | 9 | WRITING 4 |
| Musician | 8 | 2 | 4 | 3 | 5 | 5 | 13 | MUSIC 6 |
| Hacker | 5 | 4 | 4 | 3 | 4 | 12 | 8 | COMPUTERS 6 |
| Custom | — | — | — | — | — | — | — | (point allocation) |

### Game Initialization (on "Start Game")

1. Create world via WorldFactory
2. Create founder creature via CreatureFactory with player's choices
3. Attach Liberal component to founder (status: ACTIVE)
4. Set founder as LCS founder in world state
5. Create initial squad containing founder
6. Place founder at Homeless Shelter (starting base)
7. Set game date to January 1, STARTYEAR
8. Transition to Base Mode

---

## Testing Strategy

- **Component tests** (React Testing Library): Each wizard step renders correctly, accepts input, advances
- **Integration test**: Full wizard flow creates valid game state
- **Unit test**: Attribute point allocation validates min/max/total constraints
- **Snapshot test**: Character class presets produce expected attribute distributions
