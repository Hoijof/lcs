import type { GameRNG } from "@/engine/core/random";
import { DIFFICULTY_VALUES, MAXATTRIBUTE } from "@/engine/types/constants";
import { Attribute, Difficulty, Skill } from "@/engine/types/enums";

// === Types ===

export interface CreatureBase {
  attributes: Record<Attribute, number>;
  skills: Record<Skill, number>;
  skillXP: Record<Skill, number>;
  juice: number;
}

export interface JuiceModifier {
  bonus: number;
  multiplier: number;
  cap: number; // 0 means no cap
}

export interface SkillCheckParams {
  attributeValue: number;
  skillLevel: number;
  difficulty: Difficulty;
}

export interface SkillCheckResult {
  roll: number;
  success: boolean;
}

// === Factories ===

export function createCreatureBase(): CreatureBase {
  const attributes = {} as Record<Attribute, number>;
  for (const attr of Object.values(Attribute)) {
    if (typeof attr === "number") {
      attributes[attr as Attribute] = 1;
    }
  }

  const skills = {} as Record<Skill, number>;
  const skillXP = {} as Record<Skill, number>;
  for (const skill of Object.values(Skill)) {
    if (typeof skill === "number") {
      skills[skill as Skill] = 0;
      skillXP[skill as Skill] = 0;
    }
  }

  return { attributes, skills, skillXP, juice: 0 };
}

// === Juice System ===

export function getJuiceModifier(juice: number): JuiceModifier {
  if (juice <= -50) return { bonus: 0, multiplier: 1.0, cap: 1 };
  if (juice <= -10) return { bonus: 0, multiplier: 1.0, cap: 4 };
  if (juice < 0) return { bonus: 0, multiplier: 1.0, cap: 6 };
  if (juice < 10) return { bonus: 0, multiplier: 1.0, cap: 8 };
  if (juice < 50) return { bonus: 0, multiplier: 1.0, cap: 0 };
  if (juice < 100) return { bonus: 1, multiplier: 1.0, cap: 0 };
  if (juice < 200) return { bonus: 2, multiplier: 1.0, cap: 0 };
  if (juice < 500) return { bonus: 3, multiplier: 1.2, cap: 0 };
  if (juice < 1000) return { bonus: 4, multiplier: 1.4, cap: 0 };
  return { bonus: 6, multiplier: 1.5, cap: 0 };
}

// === Attribute Modifiers ===

export interface AttributeModifiers {
  preMultipliers: Map<string, number>;
  linearModifiers: Map<string, number>;
  postMultipliers: Map<string, number>;
}

export function createEmptyModifiers(): AttributeModifiers {
  return {
    preMultipliers: new Map(),
    linearModifiers: new Map(),
    postMultipliers: new Map(),
  };
}

/** Three-stage attribute modification: (base * pre + linear) * post */
export function getModifiedAttribute(
  base: number,
  modifiers: AttributeModifiers,
): number {
  let preMult = 1.0;
  for (const v of modifiers.preMultipliers.values()) preMult *= v;

  let linear = 0;
  for (const v of modifiers.linearModifiers.values()) linear += v;

  let postMult = 1.0;
  for (const v of modifiers.postMultipliers.values()) postMult *= v;

  const result = Math.floor((base * preMult + linear) * postMult);
  return Math.max(0, Math.min(MAXATTRIBUTE, result));
}

// === Skill Checks ===

export function skillCheck(
  params: SkillCheckParams,
  rng: GameRNG,
): SkillCheckResult {
  const { attributeValue, skillLevel, difficulty } = params;
  const threshold = DIFFICULTY_VALUES[difficulty];

  const roll =
    attributeValue + Math.floor(skillLevel / 2) + rng.random(skillLevel + 1);

  return {
    roll,
    success: difficulty === Difficulty.AUTOMATIC || roll >= threshold,
  };
}

// === Skill XP ===

const XP_PER_LEVEL = [0, 10, 25, 50, 100, 200, 400, 700, 1100, 1600];

export function gainSkillXP(
  base: CreatureBase,
  skill: Skill,
  amount: number,
): boolean {
  base.skillXP[skill] += amount;
  const currentLevel = base.skills[skill];
  const threshold = XP_PER_LEVEL[currentLevel + 1];

  if (threshold !== undefined && base.skillXP[skill] >= threshold) {
    base.skills[skill]++;
    base.skillXP[skill] = 0;
    return true; // leveled up
  }
  return false;
}
