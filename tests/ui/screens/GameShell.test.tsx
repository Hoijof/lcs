import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GameShell } from "@/ui/screens/GameShell";

describe("GameShell", () => {
  it("should start on title screen", () => {
    render(<GameShell />);
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /new game/i }),
    ).toBeInTheDocument();
  });

  it("should navigate to founder questions on New Game", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    expect(screen.getByText(/what is your name/i)).toBeInTheDocument();
  });

  it("should return to title on back from first wizard step", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(screen.getByText("Liberal Crime Squad")).toBeInTheDocument();
  });

  it("should transition to base mode after completing wizard", async () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: /new game/i }));

    // Complete wizard
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    fireEvent.click(screen.getByRole("button", { name: /^male$/i }));
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));
    fireEvent.click(screen.getByRole("button", { name: /normal/i }));
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    await waitFor(() => {
      expect(screen.getByText(/base mode/i)).toBeInTheDocument();
    });
  });
});
