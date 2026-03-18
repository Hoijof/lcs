import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FounderQuestions } from "@/ui/screens/FounderQuestions";
import { GameFlag } from "@/engine/types/enums";

describe("FounderQuestions", () => {
  it("should start on name step", () => {
    render(<FounderQuestions onComplete={() => {}} onCancel={() => {}} />);
    expect(screen.getByText(/what is your name/i)).toBeInTheDocument();
  });

  it("should advance through all steps and call onComplete", () => {
    const onComplete = vi.fn();
    render(<FounderQuestions onComplete={onComplete} onCancel={() => {}} />);

    // Step 1: Name
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Power" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    // Step 2: Gender — use exact match to avoid Male/Female conflict
    fireEvent.click(screen.getByRole("button", { name: /^male$/i }));

    // Step 3: Class
    fireEvent.click(screen.getByRole("button", { name: /activist/i }));

    // Step 4: Difficulty
    fireEvent.click(screen.getByRole("button", { name: /normal/i }));

    // Step 5: Slogan
    expect(screen.getByLabelText(/slogan/i)).toHaveValue("We need a slogan!");
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));

    expect(onComplete).toHaveBeenCalledWith({
      givenName: "Max",
      surname: "Power",
      gender: "MALE",
      classAttributes: {
        HEART: 8,
        WISDOM: 2,
        HEALTH: 5,
        STRENGTH: 4,
        AGILITY: 5,
        INTELLIGENCE: 6,
        CHARISMA: 10,
      },
      classSkill: "PERSUASION",
      classSkillLevel: 4,
      difficulty: GameFlag.NORMAL,
      slogan: "We need a slogan!",
    });
  });

  it("should go back from gender to name with preserved data", () => {
    render(<FounderQuestions onComplete={() => {}} onCancel={() => {}} />);

    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Max" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));

    // Now on gender step — go back
    fireEvent.click(screen.getByRole("button", { name: /back/i }));

    // Should be on name step with preserved data
    expect(screen.getByLabelText(/first name/i)).toHaveValue("Max");
  });

  it("should call onCancel when back from first step", () => {
    const onCancel = vi.fn();
    render(<FounderQuestions onComplete={() => {}} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
