import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ClassStep } from "@/ui/screens/founder/ClassStep";

describe("ClassStep", () => {
  it("should render all class preset options", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByText(/A - Activist/)).toBeInTheDocument();
    expect(screen.getByText(/B - Politician/)).toBeInTheDocument();
    expect(screen.getByText(/C - Gang Member/)).toBeInTheDocument();
    expect(screen.getByText(/D - Student/)).toBeInTheDocument();
    expect(screen.getByText(/E - Musician/)).toBeInTheDocument();
    expect(screen.getByText(/F - Hacker/)).toBeInTheDocument();
    expect(screen.getByText(/G - Custom/)).toBeInTheDocument();
  });

  it("should call onNext with preset attributes when class selected by click", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/A - Activist/));
    expect(onNext).toHaveBeenCalledWith({
      attributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      skill: "PERSUASION",
      skillLevel: 4,
    });
  });

  it("should call onNext with preset when key pressed", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.keyDown(document, { key: "a" });
    expect(onNext).toHaveBeenCalledWith({
      attributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      skill: "PERSUASION",
      skillLevel: 4,
    });
  });

  it("should show custom allocation when G clicked", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/G - Custom/));
    expect(screen.getByText(/heart/i)).toBeInTheDocument();
    expect(screen.getByText(/points remaining/i)).toBeInTheDocument();
  });

  it("should show custom allocation when G key pressed", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.keyDown(document, { key: "g" });
    expect(screen.getByText(/heart/i)).toBeInTheDocument();
    expect(screen.getByText(/points remaining/i)).toBeInTheDocument();
  });

  it("should allow incrementing attributes in custom mode via click", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByText(/G - Custom/));
    const plusButtons = screen.getAllByText("[+]");
    fireEvent.click(plusButtons[0]); // Heart +
    fireEvent.click(plusButtons[0]); // Heart +
    expect(screen.getByTestId("attr-HEART-value")).toHaveTextContent("3");
  });

  it("should call onBack when Escape pressed", () => {
    const onBack = vi.fn();
    render(<ClassStep onNext={() => {}} onBack={onBack} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onBack).toHaveBeenCalledOnce();
  });
});
