import { describe, expect, it } from "vitest";
import {
  canGrasp,
  canSee,
  canWalk,
  createHumanBody,
  isAlive,
  isIncapacitated,
} from "@/engine/components/body";

describe("Body", () => {
  it("creates human body with correct part hierarchy", () => {
    const body = createHumanBody();
    expect(body.parts).toHaveLength(6); // HEAD, TORSO, LEFT_ARM, RIGHT_ARM, LEFT_LEG, RIGHT_LEG
    expect(body.blood).toBe(100);
    expect(body.alive).toBe(true);
  });

  it("head has brain and eyes", () => {
    const body = createHumanBody();
    const head = body.parts.find((p) => p.name === "HEAD");
    expect(head).toBeDefined();
    const organNames = head?.organs.map((o) => o.name);
    expect(organNames).toContain("Brain");
    expect(organNames.filter((n) => n === "Eye")).toHaveLength(2);
  });

  it("head has nose, tongue, and teeth", () => {
    const body = createHumanBody();
    const head = body.parts.find((p) => p.name === "HEAD");
    const organNames = head?.organs.map((o) => o.name);
    expect(organNames).toContain("Nose");
    expect(organNames).toContain("Tongue");
    expect(organNames.filter((n) => n === "Tooth")).toHaveLength(4);
  });

  it("torso has vital organs", () => {
    const body = createHumanBody();
    const torso = body.parts.find((p) => p.name === "TORSO");
    const organNames = torso?.organs.map((o) => o.name);
    expect(organNames).toContain("Heart");
    expect(organNames).toContain("Liver");
    expect(organNames).toContain("Stomach");
    expect(organNames.filter((n) => n === "Lung")).toHaveLength(2);
    expect(organNames.filter((n) => n === "Kidney")).toHaveLength(2);
  });

  it("torso has spine and ribs", () => {
    const body = createHumanBody();
    const torso = body.parts.find((p) => p.name === "TORSO");
    const organNames = torso?.organs.map((o) => o.name);
    expect(organNames).toContain("Upper Spine");
    expect(organNames).toContain("Lower Spine");
    expect(organNames.filter((n) => n === "Rib")).toHaveLength(2);
  });

  it("canWalk requires functional legs", () => {
    const body = createHumanBody();
    expect(canWalk(body)).toBe(true);

    // Sever both legs
    const leftLeg = body.parts.find((p) => p.name === "LEFT_LEG")!;
    const rightLeg = body.parts.find((p) => p.name === "RIGHT_LEG")!;
    leftLeg.severed = true;
    rightLeg.severed = true;
    expect(canWalk(body)).toBe(false);
  });

  it("canGrasp requires functional arms", () => {
    const body = createHumanBody();
    expect(canGrasp(body)).toBe(true);

    const leftArm = body.parts.find((p) => p.name === "LEFT_ARM")!;
    const rightArm = body.parts.find((p) => p.name === "RIGHT_ARM")!;
    leftArm.severed = true;
    rightArm.severed = true;
    expect(canGrasp(body)).toBe(false);
  });

  it("canSee requires at least one eye", () => {
    const body = createHumanBody();
    expect(canSee(body)).toBe(true);

    // Damage both eyes
    const head = body.parts.find((p) => p.name === "HEAD")!;
    const eyes = head.organs.filter((o) => o.name === "Eye");
    for (const eye of eyes) {
      eye.currentHealth = 0;
    }
    expect(canSee(body)).toBe(false);
  });

  it("death at 0 blood", () => {
    const body = createHumanBody();
    body.blood = 0;
    body.alive = false;
    expect(isAlive(body)).toBe(false);
  });

  it("incapacitated when cannot walk", () => {
    const body = createHumanBody();
    expect(isIncapacitated(body)).toBe(false);

    const leftLeg = body.parts.find((p) => p.name === "LEFT_LEG")!;
    const rightLeg = body.parts.find((p) => p.name === "RIGHT_LEG")!;
    leftLeg.severed = true;
    rightLeg.severed = true;
    expect(isIncapacitated(body)).toBe(true);
  });
});
