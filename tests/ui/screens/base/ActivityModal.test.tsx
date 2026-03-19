import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActivityModal } from "@/ui/screens/base/ActivityModal";
import { Activity } from "@/engine/types/enums";

describe("ActivityModal", () => {
  it("should display member name", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/max power/i)).toBeInTheDocument();
  });

  it("should display activity options", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: /lay low/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /community service/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /donations/i }),
    ).toBeInTheDocument();
  });

  it("should call onSelect with chosen activity", () => {
    const onSelect = vi.fn();
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={onSelect}
        onClose={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /donations/i }));
    expect(onSelect).toHaveBeenCalledWith(Activity.DONATIONS);
  });

  it("should call onClose when close button clicked", () => {
    const onClose = vi.fn();
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.NONE}
        onSelect={() => {}}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("should highlight current activity", () => {
    render(
      <ActivityModal
        memberName="Max Power"
        currentActivity={Activity.DONATIONS}
        onSelect={() => {}}
        onClose={() => {}}
      />,
    );
    const donationsBtn = screen.getByRole("button", { name: /donations/i });
    expect(donationsBtn.className).toContain("bg-green");
  });
});
