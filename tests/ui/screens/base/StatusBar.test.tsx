import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBar } from "@/ui/screens/base/StatusBar";

describe("StatusBar", () => {
  it("should display the message", () => {
    render(<StatusBar message="A day passes..." />);
    expect(screen.getByText(/a day passes/i)).toBeInTheDocument();
  });

  it("should display Ready when message is empty", () => {
    render(<StatusBar message="" />);
    expect(screen.getByText(/ready/i)).toBeInTheDocument();
  });
});
