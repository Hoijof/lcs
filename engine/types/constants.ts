import { Difficulty } from "./enums";

export const MAXATTRIBUTE = 99;
export const JUICEMIN = -50;
export const JUICEMAX = 1000;
export const STARTYEAR = 2017;
export const FUTUREYEAR = 2100;

/** Numeric difficulty thresholds for skill checks */
export const DIFFICULTY_VALUES: Record<Difficulty, number> = {
  [Difficulty.AUTOMATIC]: 0,
  [Difficulty.TRIVIAL]: 1,
  [Difficulty.EASY]: 3,
  [Difficulty.BELOW_AVERAGE]: 5,
  [Difficulty.AVERAGE]: 7,
  [Difficulty.ABOVE_AVERAGE]: 9,
  [Difficulty.CHALLENGING]: 11,
  [Difficulty.HARD]: 13,
  [Difficulty.FORMIDABLE]: 15,
  [Difficulty.HEROIC]: 17,
  [Difficulty.SUPERHEROIC]: 19,
  [Difficulty.IMPOSSIBLE]: 21,
};
