# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Liberal Crime Squad (LCS) — web remake of the turn-based tactical strategy/political simulation game. Built with Next.js 16, React 19, TypeScript, Phaser.js (tactical maps), Zustand (state), Tailwind 4.

## Commands

```bash
bun run dev          # Dev server
bun run build        # Production build
bun run lint         # Biome check (linter)
bun run format       # Biome format --write
bun run test         # Vitest (once test infra is set up)
```

## Next.js 16 Warning

This uses **Next.js 16.2.0** which has breaking changes from earlier versions. **Always read the relevant guide in `node_modules/next/dist/docs/` before writing any code.** Heed deprecation notices. Do not rely on training data for Next.js APIs.

## Development Methodology: Hoijof Process

This project follows the **Hoijof Process** (`hoijof-process.md`) — a documentation-first, TDD methodology optimized for AI collaboration. The workflow is strict:

1. **Read the roadmap** → `plans/MVP/mvp-roadmap.md`
2. **Read/write the design doc** before any code (must be `Status: APPROVED`)
3. **Follow the implementation plan** task-by-task using the TDD loop:
   - Write failing tests → Run (verify fail) → Implement → Run (verify pass) → Atomic commit
4. **Definition of Done**: Tests pass + atomic commit + task marked `[x]` in plan AND roadmap
5. **Context reset**: After milestones, update the roadmap's Memory Log and start a fresh session

### Starting Prompt

```
Let's read our plans/MVP/mvp-roadmap.md and plan our next task.
Read the game documentation for reference:
@GAME_DOCUMENTATION.md
Please ask me any questions you may get along the way.
```

### Commit Convention

Conventional commits scoped by milestone: `feat(p1): add seeded PRNG`, `fix(p5): tile walkability edge case`

## Architecture

### Planned Directory Structure (created incrementally per milestone)

- `/engine/ecs/` — Entity-Component System (data-oriented, not class-based)
- `/engine/core/` — MasterController (Zustand), action queue, seeded PRNG
- `/engine/types/` — All enums, constants, interfaces
- `/engine/components/` — CreatureBase, Body, Liberal, Inventory, etc.
- `/engine/factories/` — CreatureFactory, ItemFactory, WorldFactory (pure functions)
- `/engine/data/` — GameData loader, condition parser
- `/engine/systems/` — Day cycle, news, public opinion, heat
- `/engine/scenes/` — Combat, chase (game logic, not Phaser scenes)
- `/data/` — JSON game definitions (converted from original XML)
- `/ui/screens/` — React screen components (BaseMode, SiteMode, Combat, etc.)
- `/ui/common/` — Shared React UI components
- `/lib/` — Zustand store hooks, IndexedDB adapter
- `/plans/` — Roadmaps, design docs, implementation plans (Hoijof Process)

### Key Design Decisions

- **ECS is data-oriented**: Entities are plain objects with GUID + `Map<string, Component>`, not class instances
- **Zustand over Redux**: Lighter, better for frequent game state mutations
- **Phaser for tile maps only**: All menus/management UI is React. Phaser canvas has React overlays.
- **Factories are pure functions**: Take definition + registry + RNG, return entities
- **Seeded PRNG**: Mulberry32 for deterministic gameplay and reproducible tests
- **JSON over XML**: Game data converted from original XML schemas to JSON at design time

### Game Phase Cycle

```
BASE → TROUBLE → ACTIVITY → POST_ACTIVITY → CCS → ELECTIONS → ADVANCE_DAY → NEWS → DAILY_CLEANUP → BASE
```

MVP implements all except CCS and ELECTIONS (stubs).

## Reference

- `GAME_DOCUMENTATION.md` — Complete game mechanics reference (2360 lines, 30 sections)
- `hoijof-process.md` — Development methodology
- `plans/MVP/mvp-roadmap.md` — Current phase roadmap with Memory Log

@AGENTS.md
