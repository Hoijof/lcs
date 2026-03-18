import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GenderStep } from "@/ui/screens/founder/GenderStep";

describe("GenderStep", () => {
  it("should render three gender options", () => {
    render(<GenderStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByRole("button", { name: /^male$/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^female$/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /non-binary/i }),
    ).toBeInTheDocument();
  });

  it("should call onNext with selected gender", () => {
    const onNext = vi.fn();
    render(<GenderStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /female/i }));
    expect(onNext).toHaveBeenCalledWith({ gender: "FEMALE" });
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<GenderStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
