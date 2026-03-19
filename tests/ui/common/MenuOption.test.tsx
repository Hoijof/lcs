import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MenuOption } from "@/ui/common/MenuOption";

describe("MenuOption", () => {
  it("should display hotkey and label", () => {
    render(<MenuOption hotkey="W" label="Wait" onClick={() => {}} />);
    expect(screen.getByText("W")).toBeInTheDocument();
    expect(screen.getByText("Wait")).toBeInTheDocument();
  });

  it("should call onClick when clicked", () => {
    const onClick = vi.fn();
    render(<MenuOption hotkey="W" label="Wait" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("should render as disabled when disabled prop is true", () => {
    render(<MenuOption hotkey="X" label="Save" onClick={() => {}} disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
