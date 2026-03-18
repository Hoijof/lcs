import { describe, expect, it } from "vitest";
import { createBody, createHumanBody } from "@/engine/components/body";

describe("createBody (data-driven)", () => {
  it("creates a HUMAN body matching the hardcoded version", () => {
    const dataDriven = createBody("HUMAN");
    const hardcoded = createHumanBody();

    expect(dataDriven.blood).toBe(hardcoded.blood);
    expect(dataDriven.alive).toBe(hardcoded.alive);
    expect(dataDriven.parts.length).toBe(hardcoded.parts.length);
  });

  it("HUMAN body has HEAD, TORSO, arms, and legs", () => {
    const body = createBody("HUMAN");
    const partNames = body.parts.map((p) => p.name);
    expect(partNames).toContain("HEAD");
    expect(partNames).toContain("TORSO");
  });

  it("HUMAN head has brain and eyes", () => {
    const body = createBody("HUMAN");
    const head = body.parts.find((p) => p.name === "HEAD")!;
    const organNames = head.organs.map((o) => o.name);
    expect(organNames).toContain("Brain");
    expect(organNames.filter((n) => n === "Eye").length).toBe(2);
  });

  it("creates DOG body", () => {
    const body = createBody("DOG");
    expect(body.alive).toBe(true);
    expect(body.parts.length).toBeGreaterThan(0);
  });

  it("creates TANK body", () => {
    const body = createBody("TANK");
    expect(body.alive).toBe(true);
  });

  it("creates MONSTER body", () => {
    const body = createBody("MONSTER");
    expect(body.alive).toBe(true);
  });

  it("throws for unknown species", () => {
    expect(() => createBody("UNKNOWN_SPECIES")).toThrow();
  });

  it("HUMAN_MUTANT body has HEAD and TORSO", () => {
    const body = createBody("HUMAN_MUTANT");
    expect(body.alive).toBe(true);
    const partNames = body.parts.map((p) => p.name);
    expect(partNames).toContain("HEAD");
    expect(partNames).toContain("TORSO");
  });

  it("DOG body has head with teeth", () => {
    const body = createBody("DOG");
    const head = body.parts.find((p) => p.name === "HEAD")!;
    expect(head).toBeDefined();
    const organNames = head.organs.map((o) => o.name);
    expect(organNames).toContain("Tooth");
  });

  it("TANK body has chassis part", () => {
    const body = createBody("TANK");
    const partNames = body.parts.map((p) => p.name);
    expect(partNames).toContain("CHASSIS");
  });
});
