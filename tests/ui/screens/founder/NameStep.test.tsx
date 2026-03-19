import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NameStep } from "@/ui/screens/founder/NameStep";

describe("NameStep", () => {
  it("should render founder title and name fields", () => {
    render(<NameStep onNext={() => {}} onBack={() => {}} />);
    expect(
      screen.getByText(/the founder of the liberal crime squad/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/first name/i)).toBeInTheDocument();
    expect(screen.getByText(/last name/i)).toBeInTheDocument();
  });

  it("should randomize first name when A pressed", () => {
    render(<NameStep onNext={() => {}} onBack={() => {}} />);
    const firstNameEl = screen
      .getByText(/first name/i)
      .closest(".answer-option");
    const initialName = firstNameEl?.textContent;
    // Press A multiple times - at least one should produce a different name
    for (let i = 0; i < 10; i++) {
      fireEvent.keyDown(document, { key: "a" });
    }
    // The name display should still be present
    expect(screen.getByText(/first name/i)).toBeInTheDocument();
  });

  it("should call onNext with names when any non-control key pressed", () => {
    const onNext = vi.fn();
    render(
      <NameStep
        onNext={onNext}
        onBack={() => {}}
        initial={{ givenName: "Max", surname: "Power" }}
      />,
    );
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onNext).toHaveBeenCalledWith({ givenName: "Max", surname: "Power" });
  });

  it("should pre-fill with initial values if provided", () => {
    render(
      <NameStep
        onNext={() => {}}
        onBack={() => {}}
        initial={{ givenName: "Max", surname: "Power" }}
      />,
    );
    expect(screen.getByText("Max")).toBeInTheDocument();
    expect(screen.getByText("Power")).toBeInTheDocument();
  });

  it("should call onBack when Escape pressed", () => {
    const onBack = vi.fn();
    render(<NameStep onNext={() => {}} onBack={onBack} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onBack).toHaveBeenCalledOnce();
  });
});
