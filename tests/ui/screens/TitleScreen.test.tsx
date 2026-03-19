import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TitleScreen } from "@/ui/screens/TitleScreen";

describe("TitleScreen", () => {
  it("should display game title", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should display press any key prompt", () => {
    render(<TitleScreen onNewGame={() => {}} />);
    expect(
      screen.getByText(/press any other key to pursue your liberal agenda/i),
    ).toBeInTheDocument();
  });

  it("should call onNewGame when clicked", () => {
    const onNewGame = vi.fn();
    render(<TitleScreen onNewGame={onNewGame} />);
    fireEvent.click(
      screen.getByText("Liberal Crime Squad").closest(".game-screen")!,
    );
    expect(onNewGame).toHaveBeenCalledOnce();
  });

  it("should call onNewGame on keypress", () => {
    const onNewGame = vi.fn();
    render(<TitleScreen onNewGame={onNewGame} />);
    fireEvent.keyDown(document, { key: "a" });
    expect(onNewGame).toHaveBeenCalledOnce();
  });

  it("should not call onNewGame on Escape", () => {
    const onNewGame = vi.fn();
    render(<TitleScreen onNewGame={onNewGame} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onNewGame).not.toHaveBeenCalled();
  });
});
