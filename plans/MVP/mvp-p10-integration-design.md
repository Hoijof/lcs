# P10 — MVP Integration & Polish — Design Document

**Status:** APPROVED
**Phase:** MVP
**Depends on:** P1-P9

---

## Goal

Wire all systems into a coherent playable loop. Fix bugs, add keyboard shortcuts, polish UX, and deploy to Vercel.

---

## Decisions

- **No new features** — this is integration and bug fixing only.
- **Keyboard shortcut system** — global handler that routes to context-appropriate actions.
- **Basic responsive layout** — works on desktop (1024px+), tablet tolerated, mobile deferred.
- **Vercel deployment** — standard Next.js deploy, no special config needed.
- **Error boundaries** — wrap game screens in React error boundaries to catch crashes gracefully.

---

## Scope

### Integration Checklist

- [ ] Title Screen → New Game → Founder Questions → Base Mode (full flow)
- [ ] Base Mode → Travel → Site Mode → Combat → Return → Base Mode
- [ ] Base Mode → Wait → Activities → News → Base Mode
- [ ] Save → Reload page → Load → Resume at correct state
- [ ] Game state consistency after 10+ day cycles
- [ ] Memory/performance profiling (no leaks from Phaser ↔ React)

### Keyboard Shortcut System

Global keyboard handler that:
1. Checks current screen context
2. Routes key to appropriate action
3. Prevents default browser behavior for game keys
4. Shows available hotkeys per screen

### Error Handling

- React Error Boundary wrapping game screens
- Graceful fallback for Phaser initialization failure
- Save corruption detection + "start new game" fallback

### Deployment

- `bun run build` → verify no build errors
- Vercel project creation
- Environment: none needed for MVP (all client-side)

---

## Testing Strategy

- **End-to-end manual testing**: Play through the full loop 3+ times
- **Automated smoke test**: Playwright basic flow (title → create → base mode renders)
- **Performance**: No frame drops below 30fps in Phaser, no memory growth over 10 day cycles
- Target: ~5 automated tests + manual verification checklist
