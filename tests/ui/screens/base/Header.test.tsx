import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Header } from "@/ui/screens/base/Header";

describe("Header", () => {
  const props = {
    slogan: "We need a slogan!",
    money: 200,
    dateString: "January 1, 2017",
  };

  it("should display organization name", () => {
    render(<Header {...props} />);
    expect(screen.getByText(/liberal crime squad/i)).toBeInTheDocument();
  });

  it("should display slogan", () => {
    render(<Header {...props} />);
    expect(screen.getByText("We need a slogan!")).toBeInTheDocument();
  });

  it("should display money", () => {
    render(<Header {...props} />);
    expect(screen.getByText("$200")).toBeInTheDocument();
  });

  it("should display date", () => {
    render(<Header {...props} />);
    expect(screen.getByText("January 1, 2017")).toBeInTheDocument();
  });
});
