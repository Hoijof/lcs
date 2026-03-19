import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MenuBar } from "@/ui/screens/base/MenuBar";

describe("MenuBar", () => {
  const actions = {
    onActivate: vi.fn(),
    onWait: vi.fn(),
    onTravel: vi.fn(),
    onStatusMessage: vi.fn(),
  };

  it("should render menu options", () => {
    render(<MenuBar {...actions} />);
    expect(screen.getByText("Activate")).toBeInTheDocument();
    expect(screen.getByText("Wait")).toBeInTheDocument();
    expect(screen.getByText("Travel")).toBeInTheDocument();
  });

  it("should call onWait when Wait clicked", () => {
    render(<MenuBar {...actions} />);
    fireEvent.click(screen.getByText("Wait").closest("button")!);
    expect(actions.onWait).toHaveBeenCalledOnce();
  });

  it("should call onActivate when Activate clicked", () => {
    render(<MenuBar {...actions} />);
    fireEvent.click(screen.getByText("Activate").closest("button")!);
    expect(actions.onActivate).toHaveBeenCalledOnce();
  });
});
