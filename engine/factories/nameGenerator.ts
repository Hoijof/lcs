import type { GameRNG } from "@/engine/core/random";
import { GameData } from "@/engine/data/gameData";

export interface GeneratedName {
  givenName: string;
  surname: string;
}

export function generateName(gender: string, rng: GameRNG): GeneratedName {
  const names = GameData.getNames();

  let firstNameList: string[];
  switch (gender) {
    case "MALE":
      firstNameList = names.firstNamesMale;
      break;
    case "WHITEMALEPATRIARCH":
      firstNameList = names.firstNamesMale;
      break;
    case "FEMALE":
      firstNameList = names.firstNamesFemale;
      break;
    case "NEUTRAL":
      firstNameList = names.firstNamesNeutral;
      break;
    case "MALE_BIAS":
      // 2/3 male, 1/3 female
      firstNameList =
        rng.random(3) < 2 ? names.firstNamesMale : names.firstNamesFemale;
      break;
    case "FEMALE_BIAS":
      // 2/3 female, 1/3 male
      firstNameList =
        rng.random(3) < 2 ? names.firstNamesFemale : names.firstNamesMale;
      break;
    default:
      // 50/50 male/female
      firstNameList =
        rng.random(2) === 0 ? names.firstNamesMale : names.firstNamesFemale;
      break;
  }

  const givenName = firstNameList[rng.random(firstNameList.length)];
  const surname = names.surnames[rng.random(names.surnames.length)];

  return { givenName, surname };
}
