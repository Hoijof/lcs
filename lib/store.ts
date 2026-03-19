import { useStore } from "zustand";
import {
  createGameStore,
  type GameState,
} from "@/engine/core/masterController";
// Self-import so vi.spyOn(storeModule, 'getGameStore') is intercepted
// when useGameStore calls selfRef.getGameStore(). Vitest resolves circular
// imports to the same module namespace that the spy patches.
import * as selfRef from "@/lib/store";

// Singleton store for the app
let gameStore: ReturnType<typeof createGameStore> | null = null;

export function getGameStore(seed?: number) {
  if (!gameStore) {
    gameStore = createGameStore(seed);
  }
  return gameStore;
}

export function resetGameStore(seed?: number) {
  gameStore = createGameStore(seed);
  return gameStore;
}

/** React hook for accessing game state */
export function useGameStore<T>(selector: (state: GameState) => T): T {
  // Call via selfRef so vi.spyOn(storeModule, 'getGameStore') is intercepted.
  return useStore(selfRef.getGameStore(), selector);
}
