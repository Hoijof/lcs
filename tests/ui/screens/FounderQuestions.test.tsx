import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FounderQuestions } from "@/ui/screens/FounderQuestions";

describe("FounderQuestions", () => {
  it("should start on name step", () => {
    render(<FounderQuestions onComplete={() => {}} onCancel={() => {}} />);
    expect(
      screen.getByText(/the founder of the liberal crime squad/i),
    ).toBeInTheDocument();
  });

  it("should advance through steps via keyboard", () => {
    const onComplete = vi.fn();
    render(<FounderQuestions onComplete={onComplete} onCancel={() => {}} />);

    // Step 1: Name - press any non-control key to continue with random name
    fireEvent.keyDown(document, { key: "Enter" });

    // Step 2: Gender - press any non-control key to continue with Male
    fireEvent.keyDown(document, { key: "Enter" });

    // Step 3: Class - press A for Activist
    fireEvent.keyDown(document, { key: "a" });

    // Step 4: Difficulty - press any key to continue with defaults
    fireEvent.keyDown(document, { key: "Enter" });

    // Step 5: Slogan - submit the form
    const input = screen.getByDisplayValue("We need a slogan!");
    fireEvent.submit(input.closest("form")!);

    expect(onComplete).toHaveBeenCalled();
    const result = onComplete.mock.calls[0][0];
    expect(result.gender).toBe("MALE");
    expect(result.classSkill).toBe("PERSUASION");
    expect(result.slogan).toBe("We need a slogan!");
  });

  it("should call onCancel when Escape from first step", () => {
    const onCancel = vi.fn();
    render(<FounderQuestions onComplete={() => {}} onCancel={onCancel} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
