import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SloganStep } from "@/ui/screens/founder/SloganStep";

describe("SloganStep", () => {
  it("should render slogan input with default value", () => {
    render(<SloganStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByLabelText(/slogan/i)).toHaveValue("We need a slogan!");
  });

  it("should call onNext with slogan when submitted", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/slogan/i), {
      target: { value: "Power to the people!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(onNext).toHaveBeenCalledWith({ slogan: "Power to the people!" });
  });

  it("should use default slogan if empty", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/slogan/i), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(onNext).toHaveBeenCalledWith({ slogan: "We need a slogan!" });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<SloganStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
