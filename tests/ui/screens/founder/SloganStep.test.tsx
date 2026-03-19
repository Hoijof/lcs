import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SloganStep } from "@/ui/screens/founder/SloganStep";

describe("SloganStep", () => {
  it("should render slogan input with default value", () => {
    render(<SloganStep onNext={() => {}} onBack={() => {}} />);
    const input = screen.getByDisplayValue("We need a slogan!");
    expect(input).toBeInTheDocument();
  });

  it("should call onNext with slogan when form submitted", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    const input = screen.getByDisplayValue("We need a slogan!");
    fireEvent.change(input, { target: { value: "Power to the people!" } });
    fireEvent.submit(input.closest("form")!);
    expect(onNext).toHaveBeenCalledWith({ slogan: "Power to the people!" });
  });

  it("should use default slogan if empty", () => {
    const onNext = vi.fn();
    render(<SloganStep onNext={onNext} onBack={() => {}} />);
    const input = screen.getByDisplayValue("We need a slogan!");
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.submit(input.closest("form")!);
    expect(onNext).toHaveBeenCalledWith({ slogan: "We need a slogan!" });
  });

  it("should call onBack when ESC go back clicked", () => {
    const onBack = vi.fn();
    render(<SloganStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByText(/press esc to go back/i));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
