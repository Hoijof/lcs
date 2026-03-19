import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DifficultyStep } from "@/ui/screens/founder/DifficultyStep";
import { GameFlag } from "@/engine/types/enums";

describe("DifficultyStep", () => {
  it("should render difficulty options with checkboxes", () => {
    render(<DifficultyStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByText(/advanced gameplay options/i)).toBeInTheDocument();
    expect(screen.getByText(/classic mode/i)).toBeInTheDocument();
    expect(screen.getByText(/nightmare mode/i)).toBeInTheDocument();
    expect(screen.getByText(/marathon mode/i)).toBeInTheDocument();
  });

  it("should toggle checkbox on click", () => {
    render(<DifficultyStep onNext={() => {}} onBack={() => {}} />);
    const classicOption = screen
      .getByText(/classic mode/i)
      .closest(".answer-option")!;
    expect(classicOption.textContent).toContain("[ ]");
    fireEvent.click(classicOption);
    expect(classicOption.textContent).toContain("[X]");
    fireEvent.click(classicOption);
    expect(classicOption.textContent).toContain("[ ]");
  });

  it("should call onNext with NORMAL flag by default on any key", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NORMAL });
  });

  it("should call onNext with NIGHTMARE when nightmare checked", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.keyDown(document, { key: "c" }); // Toggle nightmare
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NIGHTMARE });
  });

  it("should call onBack when Escape pressed", () => {
    const onBack = vi.fn();
    render(<DifficultyStep onNext={() => {}} onBack={onBack} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onBack).toHaveBeenCalledOnce();
  });
});
