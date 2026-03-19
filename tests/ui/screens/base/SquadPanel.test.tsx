import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SquadPanel } from "@/ui/screens/base/SquadPanel";
import { Activity } from "@/engine/types/enums";

describe("SquadPanel", () => {
  const members = [
    { guid: 1, name: "Max Power", activity: Activity.NONE, status: "Active" },
    {
      guid: 2,
      name: "Jane Doe",
      activity: Activity.DONATIONS,
      status: "Active",
    },
  ];

  it("should display squad name", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should display all members", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText("Max Power")).toBeInTheDocument();
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
  });

  it("should display activity labels", () => {
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={() => {}}
      />,
    );
    expect(screen.getByText(/lay low/i)).toBeInTheDocument();
    expect(screen.getByText(/donations/i)).toBeInTheDocument();
  });

  it("should call onMemberClick with guid when member clicked", () => {
    const onMemberClick = vi.fn();
    render(
      <SquadPanel
        squadName="Liberal Crime Squad"
        members={members}
        onMemberClick={onMemberClick}
      />,
    );
    fireEvent.click(screen.getByText("Max Power"));
    expect(onMemberClick).toHaveBeenCalledWith(1);
  });
});
