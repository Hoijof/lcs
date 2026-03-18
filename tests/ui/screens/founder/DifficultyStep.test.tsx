import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DifficultyStep } from "@/ui/screens/founder/DifficultyStep";
import { GameFlag } from "@/engine/types/enums";

describe("DifficultyStep", () => {
  it("should render three difficulty options", () => {
    render(<DifficultyStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByRole("button", { name: /normal/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /nightmare/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /no ccs/i })).toBeInTheDocument();
  });

  it("should call onNext with NORMAL flag", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /normal/i }));
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NORMAL });
  });

  it("should call onNext with NIGHTMARE flag", () => {
    const onNext = vi.fn();
    render(<DifficultyStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /nightmare/i }));
    expect(onNext).toHaveBeenCalledWith({ difficulty: GameFlag.NIGHTMARE });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<DifficultyStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
