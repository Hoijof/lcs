import { describe, expect, it } from "vitest";
import attacks from "@/data/attacks.json";
import bodies from "@/data/bodies.json";
import creatures from "@/data/creatures.json";
import items from "@/data/items.json";
import laws from "@/data/laws.json";
import locations from "@/data/locations.json";
import names from "@/data/names.json";
import nation from "@/data/nation.json";

describe("creatures.json", () => {
  const entries = Object.entries(creatures);

  it("has 114 creature definitions", () => {
    expect(entries.length).toBe(114);
  });

  it("each creature has required fields", () => {
    for (const [_id, def] of entries) {
      const d = def as any;
      expect(d).toHaveProperty("typeName");
      expect(d).toHaveProperty("alignment");
      expect(d).toHaveProperty("gender");
      expect(d).toHaveProperty("species");
      expect(d).toHaveProperty("attributePoints");
      expect(d).toHaveProperty("weapons");
      expect(d).toHaveProperty("flags");
      expect(Array.isArray(d.encounterNames)).toBe(true);
      expect(Array.isArray(d.weapons)).toBe(true);
      expect(Array.isArray(d.flags)).toBe(true);
    }
  });

  it("COP has POLICE flag and weapon", () => {
    const cop = (creatures as any).COP;
    expect(cop).toBeDefined();
    expect(cop.flags).toContain("POLICE");
    expect(cop.weapons.length).toBeGreaterThan(0);
  });

  it("JUDGE_CONSERVATIVE has sleeper data", () => {
    const judge = (creatures as any).JUDGE_CONSERVATIVE;
    expect(judge).toBeDefined();
    expect(judge.sleeper).toBeDefined();
    expect(judge.sleeper.views.length).toBeGreaterThan(0);
  });

  it("parses attribute ranges correctly", () => {
    const judge = (creatures as any).JUDGE_CONSERVATIVE;
    // INTELLIGENCE should be [5, 10] range
    expect(judge.attributes.INTELLIGENCE).toEqual([5, 10]);
  });

  it("parses juice ranges", () => {
    const judge = (creatures as any).JUDGE_CONSERVATIVE;
    expect(judge.juice).toEqual([100, 150]);
  });
});

describe("items.json", () => {
  const entries = Object.entries(items);

  it("has 138 item definitions", () => {
    expect(entries.length).toBe(138);
  });

  it("WEAPON_REVOLVER_38 has weapon and loot data", () => {
    const rev = (items as any).WEAPON_REVOLVER_38;
    expect(rev).toBeDefined();
    expect(rev.weapon).toBeDefined();
    expect(rev.weapon.attacks).toContain("SHOOT_38_REVOLVER");
    expect(rev.weapon.defaultClip).toBe("CLIP_38");
    expect(rev.weapon.flags).toContain("THREATENING");
  });

  it("armor items have body coverage", () => {
    const clothes = (items as any).ARMOR_CLOTHES;
    expect(clothes).toBeDefined();
    expect(clothes.armor).toBeDefined();
    expect(clothes.armor.bodyCovering.length).toBeGreaterThan(0);
  });

  it("clip items have ammo data", () => {
    const clip = (items as any).CLIP_38;
    expect(clip).toBeDefined();
    expect(clip.clip).toBeDefined();
    expect(clip.clip.ammo).toBeGreaterThan(0);
  });
});

describe("attacks.json", () => {
  const entries = Object.entries(attacks);

  it("has 37 attack definitions", () => {
    expect(entries.length).toBe(37);
  });

  it("UNARMED attack exists with correct fields", () => {
    const unarmed = (attacks as any).UNARMED;
    expect(unarmed).toBeDefined();
    expect(unarmed.skill).toBe("MARTIAL_ARTS");
    expect(unarmed.damageType).toBe("BRUISE");
  });

  it("ranged attacks have RANGED flag", () => {
    const ak = (attacks as any).SHOOT_AK47;
    expect(ak).toBeDefined();
    expect(ak.flags).toContain("RANGED");
  });
});

describe("locations.json", () => {
  const entries = Object.entries(locations);

  it("has 38 location definitions", () => {
    expect(entries.length).toBe(38);
  });

  it("RESIDENTIAL_SHELTER exists", () => {
    expect((locations as any).RESIDENTIAL_SHELTER).toBeDefined();
  });

  it("GOVERNMENT_POLICE_STATION has encounters", () => {
    const ps = (locations as any).GOVERNMENT_POLICE_STATION;
    expect(ps).toBeDefined();
    expect(ps.trouble).toBeDefined();
    expect(ps.trouble.encounters.length).toBeGreaterThan(0);
  });
});

describe("laws.json", () => {
  it("has 22 law definitions", () => {
    expect(Object.keys((laws as any).laws).length).toBe(22);
  });

  it("each law has a view reference", () => {
    for (const [_id, law] of Object.entries((laws as any).laws)) {
      expect(law).toHaveProperty("view");
    }
  });

  it("has crime definitions", () => {
    expect(Object.keys((laws as any).crimes).length).toBeGreaterThan(0);
  });

  it("has 30 crime definitions", () => {
    expect(Object.keys((laws as any).crimes).length).toBe(30);
  });

  it("has 27 view definitions", () => {
    expect(Object.keys((laws as any).views).length).toBe(27);
  });
});

describe("bodies.json", () => {
  it("has HUMAN species with 4 body parts", () => {
    const human = (bodies as any).species.HUMAN;
    expect(human).toBeDefined();
    expect(human.parts.length).toBe(4);
  });

  it("has organs with damage verbs", () => {
    const heart = (bodies as any).organs.HEART;
    expect(heart).toBeDefined();
    expect(heart.damageVerbs).toBeDefined();
    expect(heart.damageVerbs.DEFAULT).toBeDefined();
  });

  it("has body parts with organs", () => {
    const torso = (bodies as any).bodyParts.HUMAN_TORSO;
    expect(torso).toBeDefined();
    expect(torso.organs.length).toBeGreaterThan(0);
  });

  it("has 5 species", () => {
    expect(Object.keys((bodies as any).species).length).toBe(5);
  });

  it("has 17 organs", () => {
    expect(Object.keys((bodies as any).organs).length).toBe(17);
  });
});

describe("names.json", () => {
  it("has male, female, neutral first names and surnames", () => {
    const n = names as any;
    expect(n.firstNamesMale.length).toBeGreaterThan(100);
    expect(n.firstNamesFemale.length).toBeGreaterThan(100);
    expect(n.firstNamesNeutral.length).toBeGreaterThan(0);
    expect(n.surnames.length).toBeGreaterThan(100);
  });

  it("has patriarch names", () => {
    const n = names as any;
    expect(n.firstNamesPatriarch.length).toBeGreaterThan(0);
  });

  it("has archconservative surnames", () => {
    const n = names as any;
    expect(n.surnamesArchconservative.length).toBeGreaterThan(0);
  });
});

describe("nation.json", () => {
  it("has states with electoral data", () => {
    const n = nation as any;
    expect(n.states.length).toBe(51); // 50 states + DC
    const ca = n.states.find((s: any) => s.shortName === "CA");
    expect(ca).toBeDefined();
    expect(ca.electoralVotes).toBe(55);
  });

  it("has city with districts", () => {
    const n = nation as any;
    expect(n.cities.length).toBeGreaterThan(0);
    expect(n.cities[0].districts.length).toBeGreaterThan(0);
  });
});
