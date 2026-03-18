import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NameStep } from "@/ui/screens/founder/NameStep";

describe("NameStep", () => {
  it("should render first and last name inputs", () => {
    render(<NameStep onNext={() => {}} onBack={() => {}} />);
    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
  });

  it("should call onNext with names when submitted", () => {
    const onNext = vi.fn();
    render(<NameStep onNext={onNext} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onNext).toHaveBeenCalledWith({ givenName: "Max", surname: "Power" });
  });

  it("should not submit with empty first name", () => {
    const onNext = vi.fn();
    render(<NameStep onNext={onNext} onBack={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(onNext).not.toHaveBeenCalled();
  });

  it("should pre-fill with initial values if provided", () => {
    render(
      <NameStep
        onNext={() => {}}
        onBack={() => {}}
        initial={{ givenName: "Max", surname: "Power" }}
      />,
    );
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Max");
    expect(screen.getByLabelText(/last name/i)).toHaveValue("Power");
  });

  it("should call onBack when back button clicked", () => {
    const onBack = vi.fn();
    render(<NameStep onNext={() => {}} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onBack).toHaveBeenCalledOnce();
  });
});
