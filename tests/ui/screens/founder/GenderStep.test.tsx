import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GenderStep } from "@/ui/screens/founder/GenderStep";

describe("GenderStep", () => {
  it("should render with Male as default", () => {
    render(<GenderStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByText("Male")).toBeInTheDocument();
  });

  it("should cycle gender when C pressed", () => {
    render(<GenderStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByText("Male")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "c" });
    expect(screen.getByText("Female")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "c" });
    expect(screen.getByText("It's Complicated")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "c" });
    expect(screen.getByText("Male")).toBeInTheDocument();
  });

  it("should call onNext with selected gender on any other key", () => {
    const onNext = vi.fn();
    render(<GenderStep onNext={onNext} onBack={() => {}} />);
    fireEvent.keyDown(document, { key: "c" }); // Female
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onNext).toHaveBeenCalledWith({ gender: "FEMALE" });
  });

  it("should call onBack when Escape pressed", () => {
    const onBack = vi.fn();
    render(<GenderStep onNext={() => {}} onBack={onBack} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onBack).toHaveBeenCalledOnce();
  });
});
