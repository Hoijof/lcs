import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BaseMode } from "@/ui/screens/BaseMode";
import { createGameStore } from "@/engine/core/masterController";
import { initializeGame } from "@/engine/factories/founderFactory";
import { GameFlag } from "@/engine/types/enums";
import * as storeModule from "@/lib/store";

let testStore: ReturnType<typeof createGameStore>;

function setupTestStore() {
  testStore = createGameStore(42);
  const result = initializeGame({
    givenName: "Max",
    surname: "Power",
    gender: "MALE",
    classAttributes: {
      HEART: 8,
      WISDOM: 2,
      HEALTH: 5,
      STRENGTH: 4,
      AGILITY: 5,
      INTELLIGENCE: 6,
      CHARISMA: 10,
    },
    classSkill: "PERSUASION",
    classSkillLevel: 4,
    difficulty: GameFlag.NORMAL,
    slogan: "Test slogan",
    seed: 42,
  });
  testStore.getState().initGame(result);
  vi.spyOn(storeModule, "getGameStore").mockReturnValue(testStore);
}

describe("BaseMode", () => {
  beforeEach(() => {
    setupTestStore();
  });

  it("should display the header with money and date", () => {
    render(<BaseMode />);
    expect(screen.getByText("$200")).toBeInTheDocument();
    expect(screen.getByText("January 1, 2017")).toBeInTheDocument();
  });

  it("should display squad members", () => {
    render(<BaseMode />);
    expect(screen.getByText("Max Power")).toBeInTheDocument();
  });

  it("should display menu options", () => {
    render(<BaseMode />);
    expect(screen.getByText("Wait")).toBeInTheDocument();
    expect(screen.getByText("Activate")).toBeInTheDocument();
  });

  it("should advance day when Wait is clicked", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Wait").closest("button")!);
    expect(screen.getByText("January 2, 2017")).toBeInTheDocument();
  });

  it("should handle W key to advance day", () => {
    render(<BaseMode />);
    fireEvent.keyDown(document, { key: "w" });
    expect(screen.getByText("January 2, 2017")).toBeInTheDocument();
  });

  it("should show activity modal when Activate clicked", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Activate").closest("button")!);
    expect(screen.getByText(/assign activity/i)).toBeInTheDocument();
  });

  it("should show status message for stub features", () => {
    render(<BaseMode />);
    fireEvent.click(screen.getByText("Base").closest("button")!);
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });
});
