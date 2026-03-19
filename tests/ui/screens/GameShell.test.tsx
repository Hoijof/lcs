import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GameShell } from "@/ui/screens/GameShell";

describe("GameShell", () => {
  it("should start on title screen", () => {
    render(<GameShell />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
    expect(
      screen.getByText(/press any other key to pursue your liberal agenda/i),
    ).toBeInTheDocument();
  });

  it("should navigate to founder questions on keypress", () => {
    render(<GameShell />);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(
      screen.getByText(/the founder of the liberal crime squad/i),
    ).toBeInTheDocument();
  });

  it("should navigate to founder questions on click", () => {
    render(<GameShell />);
    fireEvent.click(
      screen.getByText("Liberal Crime Squad").closest(".game-screen")!,
    );
    expect(
      screen.getByText(/the founder of the liberal crime squad/i),
    ).toBeInTheDocument();
  });

  it("should return to title on Escape from first wizard step", () => {
    render(<GameShell />);
    fireEvent.keyDown(document, { key: "Enter" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should transition to base mode after completing wizard", async () => {
    render(<GameShell />);
    fireEvent.keyDown(document, { key: "Enter" });

    // Step 1: Name - continue with defaults
    fireEvent.keyDown(document, { key: "Enter" });
    // Step 2: Gender - continue with Male
    fireEvent.keyDown(document, { key: "Enter" });
    // Step 3: Class - Activist
    fireEvent.keyDown(document, { key: "a" });
    // Step 4: Difficulty - continue with defaults
    fireEvent.keyDown(document, { key: "Enter" });
    // Step 5: Slogan - submit
    const input = screen.getByDisplayValue("We need a slogan!");
    fireEvent.submit(input.closest("form")!);

    await waitFor(() => {
      expect(screen.getByText("$200")).toBeInTheDocument();
      expect(screen.getByText("Wait")).toBeInTheDocument();
    });
  });
});
