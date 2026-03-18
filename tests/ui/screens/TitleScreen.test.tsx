import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TitleScreen } from "@/ui/screens/TitleScreen";

describe("TitleScreen", () => {
  it("should display game title", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should have New Game button", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(
      screen.getByRole("button", { name: /new game/i }),
    ).toBeInTheDocument();
  });

  it("should call onNewGame when button clicked", () => {
    const onNewGame = vi.fn();
    render(<TitleScreen onNewGame={onNewGame} />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    expect(onNewGame).toHaveBeenCalledOnce();
  });
});
