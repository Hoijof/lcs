# P6 — Basic Combat System — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P5 (Site Mode)

---

## Goal

Implement turn-based two-team combat triggered during site infiltration. Covers attack resolution, damage, health, basic AI, and the combat UI.

---

## Decisions

- **Auto-combat with target priority** — matching original LCS where the player doesn't directly control each attack. Liberals auto-attack the most dangerous enemy.
- **React combat UI overlay** on Phaser canvas — shows combatants, health bars, action log.
- **MVP weapon subset** — knife, crowbar, revolver, 9mm pistol, unarmed. Enough for melee + ranged.
- **Simplified body damage** — hit location determined randomly by body part size, organ damage tracked but simplified (no individual tooth tracking in MVP).
- **No fire system in MVP** — deferred to Phase 2.
- **No hostage negotiation in MVP** — deferred to Phase 3.

---

## Architectural Design

### Combat Loop

```
COMBAT_START
  → categorize enemies (dangerous / regular / bystander)
  → per round:
    1. youFight() — each liberal attacks a target
    2. theyFight() — each enemy attacks or attempts withdrawal
    3. endOfRound() — bleeding, first aid, hauling, cleanup
  → until: all enemies dead/fled OR all liberals dead/fled OR player retreats
COMBAT_END
  → transition to: chase (if fled), site mode (if won), arrest (if surrendered)
```

### Attack Resolution (from Section 7)

```
attackRoll = associatedAttribute + weaponSkillLevel + accuracyBonus
defenseRoll = targetArmorAC + dodgeSkillLevel

if attackRoll > defenseRoll:
  damage = fixedDamage + random(0, randomDamage) + strengthBonus
  armorReduction = targetArmor.protection[hitLocation]
  finalDamage = max(0, damage - armorReduction)
  apply to target blood pool
  check body part damage / severing
```

### Conservative AI

```
for each enemy:
  if shouldWithdraw(enemy):
    enemy flees → removed from combat
  else:
    target = selectTarget(liberals)  // prioritize low-health, then random
    attack(enemy, target)
```

### Withdrawal Conditions (from Section 7)

- Non-conservative alignment (except negotiators) → likely flee
- Unarmed + no juice + afraid + blood < 70 → flee
- Blood < 45 + juice < 200 → flee
- Unbreakable flag → never flee

### Combat UI

```
┌─────────────────────────────────────────────────────┐
│ ENCOUNTER — [Location Name]                         │
├──────────────────────┬──────────────────────────────┤
│ YOUR SQUAD           │ ENEMIES                      │
│ 1. [Name] ♥♥♥♥♥♥♥♥  │ 1. [Name] ♥♥♥♥♥♥            │
│    Weapon: Revolver  │    Weapon: Nightstick        │
│ 2. [Name] ♥♥♥♥♥♥♥   │ 2. [Name] ♥♥♥♥♥♥♥♥♥         │
│    Weapon: Knife     │    Weapon: Revolver          │
├──────────────────────┴──────────────────────────────┤
│ [ACTION LOG - scrolling combat messages]            │
│ > Alex slashes at Police Officer with a knife...    │
│ > ...and hits! Blood flows from the wound.          │
│ > Police Officer fires at Alex with a revolver...   │
│ > ...miss!                                          │
├─────────────────────────────────────────────────────┤
│ [F] Continue Fighting   [R] Retreat   [S] Surrender │
└─────────────────────────────────────────────────────┘
```

### Files

```
/engine
  /scenes
    combat.ts           # Combat state machine, round processing
    attackResolver.ts   # Attack roll, damage calculation, body damage
    combatAI.ts         # Enemy target selection, withdrawal logic
/ui
  /screens
    CombatOverlay.tsx   # Combat UI overlay
    /combat
      CombatantList.tsx # Health bars, weapon display
      CombatLog.tsx     # Scrolling action messages
      CombatActions.tsx # Fight/Retreat/Surrender buttons
```

---

## Testing Strategy

- **Unit tests**: Attack roll formula, damage calculation, armor reduction, body part hit selection
- **AI tests**: Withdrawal conditions trigger correctly, target selection prioritizes dangerous enemies
- **Integration test**: Full combat round executes (youFight → theyFight → endOfRound) and resolves
- **Edge cases**: Both sides killed simultaneously, all enemies flee, player surrenders
- Target: ~20-25 tests
