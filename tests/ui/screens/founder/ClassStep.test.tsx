import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ClassStep } from "@/ui/screens/founder/ClassStep";

describe("ClassStep", () => {
  it("should render all class preset buttons", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    expect(
      screen.getByRole("button", { name: /activist/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /politician/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /gang member/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /student/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /musician/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /hacker/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /custom/i })).toBeInTheDocument();
  });

  it("should call onNext with preset attributes when class selected", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));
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

  it("should show custom allocation when Custom clicked", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    expect(screen.getByText(/heart/i)).toBeInTheDocument();
    expect(screen.getByText(/points remaining/i)).toBeInTheDocument();
  });

  it("should enforce 40 total points in custom mode", () => {
    const onNext = vi.fn();
    render(<ClassStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    const confirm = screen.getByRole("button", { name: /confirm/i });
    expect(confirm).toBeDisabled();
  });

  it("should allow incrementing and decrementing attributes in custom mode", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    const heartPlus = screen.getByTestId("attr-HEART-plus");
    fireEvent.click(heartPlus);
    fireEvent.click(heartPlus);
    expect(screen.getByTestId("attr-HEART-value")).toHaveTextContent("3");
  });

  it("should not allow attributes below minimum (1)", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    const heartMinus = screen.getByTestId("attr-HEART-minus");
    expect(heartMinus).toBeDisabled();
  });

  it("should not allow attributes above maximum (15)", () => {
    render(<ClassStep onNext={() => {}} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /custom/i }));
    const heartPlus = screen.getByTestId("attr-HEART-plus");
    for (let i = 0; i < 20; i++) fireEvent.click(heartPlus);
    expect(screen.getByTestId("attr-HEART-value")).toHaveTextContent("15");
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<ClassStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
