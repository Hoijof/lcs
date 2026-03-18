import bodiesData from "@/data/bodies.json";
import {
  BodyPartFlag,
  BodyPartLocation,
  OrganFlag,
} from "@/engine/types/enums";

// === Types ===

export interface Organ {
  name: string;
  bleed: number;
  maxHealth: number;
  currentHealth: number;
  fightPenalty: number;
  clinicTime: number;
  healDifficulty: number;
  flags: Set<OrganFlag>;
}

export interface BodyPart {
  name: string;
  location: BodyPartLocation;
  size: number;
  severAmount: number;
  organs: Organ[];
  flags: Set<BodyPartFlag>;
  severed: boolean;
}

export interface Body {
  blood: number;
  alive: boolean;
  badlyHurt: boolean;
  parts: BodyPart[];
}

// === Organ Factories ===

function organ(
  name: string,
  opts: {
    bleed?: number;
    maxHealth?: number;
    fightPenalty?: number;
    clinicTime?: number;
    healDifficulty?: number;
    flags?: OrganFlag[];
  } = {},
): Organ {
  const maxHealth = opts.maxHealth ?? 1;
  return {
    name,
    bleed: opts.bleed ?? 0,
    maxHealth,
    currentHealth: maxHealth,
    fightPenalty: opts.fightPenalty ?? 0,
    clinicTime: opts.clinicTime ?? 1,
    healDifficulty: opts.healDifficulty ?? 0,
    flags: new Set(opts.flags ?? []),
  };
}

// === Body Factory ===

export function createHumanBody(): Body {
  return {
    blood: 100,
    alive: true,
    badlyHurt: false,
    parts: [
      // HEAD (HIGH)
      {
        name: "HEAD",
        location: BodyPartLocation.HIGH,
        size: 1,
        severAmount: 100,
        severed: false,
        flags: new Set([BodyPartFlag.HEAD, BodyPartFlag.CORE]),
        organs: [
          organ("Brain", {
            bleed: 5,
            maxHealth: 4,
            fightPenalty: 100,
            clinicTime: 12,
            healDifficulty: 15,
            flags: [OrganFlag.VITAL],
          }),
          organ("Eye", {
            bleed: 1,
            maxHealth: 2,
            fightPenalty: 5,
            clinicTime: 6,
            healDifficulty: 13,
            flags: [OrganFlag.VISION, OrganFlag.SMALL],
          }),
          organ("Eye", {
            bleed: 1,
            maxHealth: 2,
            fightPenalty: 5,
            clinicTime: 6,
            healDifficulty: 13,
            flags: [OrganFlag.VISION, OrganFlag.SMALL],
          }),
          organ("Nose", {
            bleed: 1,
            maxHealth: 1,
            clinicTime: 2,
            flags: [OrganFlag.SMELL, OrganFlag.SMALL],
          }),
          organ("Tongue", {
            bleed: 1,
            maxHealth: 1,
            clinicTime: 3,
            flags: [OrganFlag.TASTE, OrganFlag.SMALL],
          }),
          organ("Tooth", { maxHealth: 1, flags: [OrganFlag.SMALL] }),
          organ("Tooth", { maxHealth: 1, flags: [OrganFlag.SMALL] }),
          organ("Tooth", { maxHealth: 1, flags: [OrganFlag.SMALL] }),
          organ("Tooth", { maxHealth: 1, flags: [OrganFlag.SMALL] }),
        ],
      },

      // TORSO (MID)
      {
        name: "TORSO",
        location: BodyPartLocation.MID,
        size: 3,
        severAmount: 200,
        severed: false,
        flags: new Set([BodyPartFlag.CORE]),
        organs: [
          organ("Heart", {
            bleed: 10,
            maxHealth: 3,
            fightPenalty: 100,
            clinicTime: 12,
            healDifficulty: 17,
            flags: [OrganFlag.VITAL],
          }),
          organ("Lung", {
            bleed: 3,
            maxHealth: 3,
            fightPenalty: 10,
            clinicTime: 6,
            healDifficulty: 13,
            flags: [OrganFlag.BREATH],
          }),
          organ("Lung", {
            bleed: 3,
            maxHealth: 3,
            fightPenalty: 10,
            clinicTime: 6,
            healDifficulty: 13,
            flags: [OrganFlag.BREATH],
          }),
          organ("Liver", {
            bleed: 4,
            maxHealth: 3,
            fightPenalty: 5,
            clinicTime: 6,
            healDifficulty: 13,
            flags: [OrganFlag.VITAL],
          }),
          organ("Stomach", {
            bleed: 3,
            maxHealth: 3,
            fightPenalty: 5,
            clinicTime: 4,
            healDifficulty: 11,
          }),
          organ("Kidney", {
            bleed: 2,
            maxHealth: 2,
            fightPenalty: 3,
            clinicTime: 4,
            healDifficulty: 11,
            flags: [OrganFlag.SMALL],
          }),
          organ("Kidney", {
            bleed: 2,
            maxHealth: 2,
            fightPenalty: 3,
            clinicTime: 4,
            healDifficulty: 11,
            flags: [OrganFlag.SMALL],
          }),
          organ("Upper Spine", {
            bleed: 2,
            maxHealth: 3,
            fightPenalty: 30,
            clinicTime: 12,
            healDifficulty: 17,
            flags: [OrganFlag.PARALYZE_QUAD],
          }),
          organ("Lower Spine", {
            bleed: 2,
            maxHealth: 3,
            fightPenalty: 20,
            clinicTime: 12,
            healDifficulty: 15,
            flags: [OrganFlag.PARALYZE_PARA],
          }),
          organ("Rib", {
            maxHealth: 2,
            fightPenalty: 2,
            clinicTime: 3,
            healDifficulty: 7,
          }),
          organ("Rib", {
            maxHealth: 2,
            fightPenalty: 2,
            clinicTime: 3,
            healDifficulty: 7,
          }),
        ],
      },

      // LEFT ARM (MID)
      {
        name: "LEFT_ARM",
        location: BodyPartLocation.MID,
        size: 1,
        severAmount: 50,
        severed: false,
        flags: new Set([BodyPartFlag.LIMB, BodyPartFlag.GRASP]),
        organs: [],
      },

      // RIGHT ARM (MID)
      {
        name: "RIGHT_ARM",
        location: BodyPartLocation.MID,
        size: 1,
        severAmount: 50,
        severed: false,
        flags: new Set([BodyPartFlag.LIMB, BodyPartFlag.GRASP]),
        organs: [],
      },

      // LEFT LEG (LOW)
      {
        name: "LEFT_LEG",
        location: BodyPartLocation.LOW,
        size: 2,
        severAmount: 60,
        severed: false,
        flags: new Set([BodyPartFlag.LIMB, BodyPartFlag.WALK]),
        organs: [],
      },

      // RIGHT LEG (LOW)
      {
        name: "RIGHT_LEG",
        location: BodyPartLocation.LOW,
        size: 2,
        severAmount: 60,
        severed: false,
        flags: new Set([BodyPartFlag.LIMB, BodyPartFlag.WALK]),
        organs: [],
      },
    ],
  };
}

// === Data-Driven Body Factory ===

/** Parse a count field that may be a number, string integer, or string range "min-max". Returns the minimum value. */
function parseCount(count: number | string | undefined): number {
  if (count === undefined || count === null) return 1;
  if (typeof count === "number") return count;
  const str = String(count);
  const rangeParts = str.split("-");
  if (rangeParts.length === 2) {
    return parseInt(rangeParts[0], 10);
  }
  return parseInt(str, 10) || 1;
}

/** Data-driven body creation from bodies.json species definition */
export function createBody(speciesId: string): Body {
  const species = (bodiesData.species as Record<string, unknown>)[speciesId] as
    | {
        name: string;
        oldAge: number;
        parts: Array<{
          id: string;
          location: string;
          count?: number | string;
          prefix?: string;
        }>;
      }
    | undefined;

  if (!species) {
    throw new Error(`Unknown species: ${speciesId}`);
  }

  const parts: BodyPart[] = [];

  for (const partRef of species.parts) {
    const partDef = (bodiesData.bodyParts as Record<string, unknown>)[
      partRef.id
    ] as
      | {
          name: string;
          size: number;
          severAmount: number;
          flags: string[];
          organs: Array<{
            id: string;
            count?: number | string;
            prefix?: string;
            names?: string;
          }>;
        }
      | undefined;

    if (!partDef) continue;

    const count = parseCount(partRef.count);
    const prefixes = partRef.prefix ? partRef.prefix.split(",") : [];

    for (let i = 0; i < count; i++) {
      const prefix = prefixes[i] ?? "";

      // Build organs for this body part
      const organs: Organ[] = [];
      for (const organRef of partDef.organs) {
        const organDef = (bodiesData.organs as Record<string, unknown>)[
          organRef.id
        ] as
          | {
              name: string;
              bleed: number;
              maxHealth: number;
              fightPenalty: number;
              clinicTime: number;
              healDifficulty: number;
              flags: string[];
            }
          | undefined;

        if (!organDef) continue;

        const organCount = parseCount(organRef.count);
        // 'names' gives per-organ distinct names; 'prefix' is for display only, not used in name
        const organNames = organRef.names ? organRef.names.split(",") : [];

        for (let j = 0; j < organCount; j++) {
          const displayName = organNames[j] ?? organDef.name;

          organs.push(
            organ(displayName, {
              bleed: organDef.bleed,
              maxHealth: organDef.maxHealth,
              fightPenalty: organDef.fightPenalty,
              clinicTime: organDef.clinicTime,
              healDifficulty: organDef.healDifficulty,
              flags: organDef.flags
                .map((f) => OrganFlag[f as keyof typeof OrganFlag])
                .filter((f) => f !== undefined) as OrganFlag[],
            }),
          );
        }
      }

      // Map body part location string to enum
      const locationMap: Record<string, BodyPartLocation> = {
        HIGH: BodyPartLocation.HIGH,
        MID: BodyPartLocation.MID,
        LOW: BodyPartLocation.LOW,
      };

      // Map body part flags to enum
      const flagMap: Record<string, BodyPartFlag> = {
        GRASP: BodyPartFlag.GRASP,
        WALK: BodyPartFlag.WALK,
        LIMB: BodyPartFlag.LIMB,
        CORE: BodyPartFlag.CORE,
        HEAD: BodyPartFlag.HEAD,
      };

      // Build part name: "LEFT_ARM", "RIGHT_ARM", or just "HEAD", "TORSO", "CHASSIS"
      const partName = prefix
        ? `${prefix.toUpperCase().replace(/ /g, "_")}_${partDef.name.toUpperCase().replace(/ /g, "_")}`
        : partDef.name.toUpperCase().replace(/ /g, "_");

      parts.push({
        name: partName,
        location: locationMap[partRef.location] ?? BodyPartLocation.MID,
        size: partDef.size,
        severAmount: partDef.severAmount,
        organs,
        flags: new Set(
          partDef.flags
            .map((f) => flagMap[f])
            .filter((f) => f !== undefined) as BodyPartFlag[],
        ),
        severed: false,
      });
    }
  }

  return {
    blood: 100,
    alive: true,
    badlyHurt: false,
    parts,
  };
}

// === Health Checks ===

export function isAlive(body: Body): boolean {
  return body.alive && body.blood > 0;
}

export function canWalk(body: Body): boolean {
  if (!isAlive(body)) return false;

  // Check for spinal paralysis
  for (const part of body.parts) {
    for (const o of part.organs) {
      if (o.flags.has(OrganFlag.PARALYZE_QUAD) && o.currentHealth <= 0) {
        return false;
      }
      if (o.flags.has(OrganFlag.PARALYZE_PARA) && o.currentHealth <= 0) {
        return false;
      }
    }
  }

  // Need at least one functional leg
  const legs = body.parts.filter(
    (p) => p.flags.has(BodyPartFlag.WALK) && !p.severed,
  );
  return legs.length > 0;
}

export function canGrasp(body: Body): boolean {
  if (!isAlive(body)) return false;

  // Check for quad paralysis
  for (const part of body.parts) {
    for (const o of part.organs) {
      if (o.flags.has(OrganFlag.PARALYZE_QUAD) && o.currentHealth <= 0) {
        return false;
      }
    }
  }

  const arms = body.parts.filter(
    (p) => p.flags.has(BodyPartFlag.GRASP) && !p.severed,
  );
  return arms.length > 0;
}

export function canSee(body: Body): boolean {
  if (!isAlive(body)) return false;

  for (const part of body.parts) {
    for (const o of part.organs) {
      if (o.flags.has(OrganFlag.VISION) && o.currentHealth > 0) {
        return true;
      }
    }
  }
  return false;
}

export function isIncapacitated(body: Body): boolean {
  return isAlive(body) && !canWalk(body);
}
