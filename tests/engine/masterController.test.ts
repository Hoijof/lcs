import { describe, expect, it } from "vitest";
import { createGameStore } from "@/engine/core/masterController";
import { GameFlag, GamePhase } from "@/engine/types/enums";

describe("MasterController", () => {
  it("initializes in BASE phase", () => {
    const store = createGameStore();
    expect(store.getState().phase).toBe(GamePhase.BASE);
  });

  it("advances phases in correct order", () => {
    const store = createGameStore();
    store.getState().advancePhase();
    expect(store.getState().phase).toBe(GamePhase.TROUBLE);
    store.getState().advancePhase();
    expect(store.getState().phase).toBe(GamePhase.ACTIVITY);
  });

  it("wraps from DAILY_CLEANUP back to BASE", () => {
    const store = createGameStore();
    // Advance through all 9 phases
    for (let i = 0; i < 9; i++) {
      store.getState().advancePhase();
    }
    expect(store.getState().phase).toBe(GamePhase.BASE);
  });

  it("tracks game date starting at STARTYEAR", () => {
    const store = createGameStore();
    const date = store.getState().date;
    expect(date.year).toBe(2017);
    expect(date.month).toBe(1);
    expect(date.day).toBe(1);
  });

  it("advances day correctly", () => {
    const store = createGameStore();
    store.getState().advanceDay();
    expect(store.getState().date.day).toBe(2);
  });

  it("handles month rollover", () => {
    const store = createGameStore();
    // Advance to Feb 1
    for (let i = 0; i < 31; i++) {
      store.getState().advanceDay();
    }
    expect(store.getState().date.month).toBe(2);
    expect(store.getState().date.day).toBe(1);
  });

  it("handles year rollover", () => {
    const store = createGameStore();
    // Advance 365 days
    for (let i = 0; i < 365; i++) {
      store.getState().advanceDay();
    }
    expect(store.getState().date.year).toBe(2018);
  });

  it("supports game flags", () => {
    const store = createGameStore();
    expect(store.getState().gameFlag).toBe(GameFlag.NORMAL);
  });
});
