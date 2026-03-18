import { createBody } from "@/engine/components/body";
import { createCreatureBase } from "@/engine/components/creatureBase";
import type { GameRNG } from "@/engine/core/random";
import { GameData } from "@/engine/data/gameData";
import type { Entity, EntityRegistry } from "@/engine/ecs/entity";
import { createItem } from "@/engine/factories/itemFactory";
import { generateName } from "@/engine/factories/nameGenerator";
import { STARTYEAR } from "@/engine/types/constants";
import { Alignment, Attribute, EntityType, Skill } from "@/engine/types/enums";
import type { Age, CreatureInfo, Inventory } from "@/engine/types/interfaces";

export interface CreatureOverrides {
  givenName?: string;
  surname?: string;
  alignment?: Alignment;
  gender?: string;
  attributes?: Record<string, number>;
  skills?: Record<string, number>;
  juice?: number;
}

// Map string alignment names to enum values
const ALIGNMENT_MAP: Record<string, Alignment> = {
  ARCHCONSERVATIVE: Alignment.ARCHCONSERVATIVE,
  CONSERVATIVE: Alignment.CONSERVATIVE,
  MODERATE: Alignment.MODERATE,
  LIBERAL: Alignment.LIBERAL,
  ELITE_LIBERAL: Alignment.ELITE_LIBERAL,
};

// Map string attribute names to enum values
const ATTRIBUTE_MAP: Record<string, Attribute> = {
  HEART: Attribute.HEART,
  WISDOM: Attribute.WISDOM,
  HEALTH: Attribute.HEALTH,
  STRENGTH: Attribute.STRENGTH,
  AGILITY: Attribute.AGILITY,
  INTELLIGENCE: Attribute.INTELLIGENCE,
  CHARISMA: Attribute.CHARISMA,
};

// Map string skill names to enum values
const SKILL_MAP: Record<string, Skill> = {};
for (const key of Object.keys(Skill)) {
  if (typeof Skill[key as keyof typeof Skill] === "number") {
    SKILL_MAP[key] = Skill[key as keyof typeof Skill] as unknown as Skill;
  }
}

export function createCreature(
  defId: string,
  registry: EntityRegistry,
  rng: GameRNG,
  overrides?: Partial<CreatureOverrides>,
): Entity {
  const def = GameData.getCreatureDef(defId);
  if (!def) throw new Error(`Unknown creature definition: ${defId}`);

  const entity = registry.createEntity(EntityType.CREATURE, defId);

  // --- CreatureBase ---
  const base = createCreatureBase();

  // Alignment used for attribute bias
  const alignment =
    overrides?.alignment ?? ALIGNMENT_MAP[def.alignment] ?? Alignment.MODERATE;

  if (overrides?.attributes) {
    // Use provided attributes directly — bypass random distribution
    for (const [attrName, value] of Object.entries(overrides.attributes)) {
      const attr = ATTRIBUTE_MAP[attrName];
      if (attr === undefined) continue;
      base.attributes[attr] = value;
    }
  } else {
    // Set minimum attributes from definition
    const attrMaxes: Partial<Record<Attribute, number>> = {};
    for (const [attrName, range] of Object.entries(def.attributes)) {
      const attr = ATTRIBUTE_MAP[attrName];
      if (attr === undefined) continue;
      const [min, max] = range;
      base.attributes[attr] = min;
      attrMaxes[attr] = max;
    }

    // Distribute remaining attribute points
    const totalPoints =
      typeof def.attributePoints === "number"
        ? def.attributePoints
        : rng.random(def.attributePoints[1] - def.attributePoints[0] + 1) +
          def.attributePoints[0];

    const currentTotal = Object.values(base.attributes).reduce(
      (s, v) => s + v,
      0,
    );
    let remaining = totalPoints - currentTotal;
    const attrKeys = Object.values(Attribute).filter(
      (v) => typeof v === "number",
    ) as Attribute[];

    while (remaining > 0) {
      // Pick random attribute, with bias
      let attr: Attribute;
      if (alignment > 0 && rng.random(3) === 0) {
        attr = Attribute.HEART;
      } else if (alignment < 0 && rng.random(3) === 0) {
        attr = Attribute.WISDOM;
      } else {
        attr = attrKeys[rng.random(attrKeys.length)];
      }

      const max = attrMaxes[attr] ?? 10;
      if (base.attributes[attr] < max) {
        base.attributes[attr]++;
        remaining--;
      }
    }
  }

  if (overrides?.skills) {
    // Use provided skills directly — bypass definition skills
    for (const [skillName, value] of Object.entries(overrides.skills)) {
      const skill = SKILL_MAP[skillName];
      if (skill === undefined) continue;
      base.skills[skill] = value;
    }
  } else {
    // Set skills from definition
    for (const [skillName, value] of Object.entries(def.skills)) {
      const skill = SKILL_MAP[skillName];
      if (skill === undefined) continue;
      if (typeof value === "number") {
        base.skills[skill] = value;
      }
    }
  }

  // Set juice
  if (overrides?.juice !== undefined) {
    base.juice = overrides.juice;
  } else if (def.juice) {
    const [jMin, jMax] = def.juice;
    base.juice = jMin + rng.random(jMax - jMin + 1);
  }

  entity.setComponent("CreatureBase", base);

  // --- CreatureInfo ---
  const name = overrides?.givenName
    ? { givenName: overrides.givenName, surname: overrides.surname ?? "" }
    : generateName(def.gender, rng);

  const encounterName =
    def.encounterNames.length > 0
      ? def.encounterNames[rng.random(def.encounterNames.length)]
      : def.typeName;

  const info: CreatureInfo = {
    givenName: name.givenName,
    surname: name.surname,
    alias: "",
    typeName: def.typeName,
    encounterName,
    alignment,
    genderLiberal: overrides?.gender ?? def.gender,
    genderConservative: overrides?.gender ?? def.gender,
    flags: new Set(def.flags),
    workLocation: null,
  };
  entity.setComponent("CreatureInfo", info);

  // --- Body ---
  const species = def.species ?? "HUMAN";
  const body = createBody(species);
  entity.setComponent("Body", body);

  // --- Age ---
  const ageRange = getAgeRange(def.age);
  const currentAge = ageRange[0] + rng.random(ageRange[1] - ageRange[0] + 1);
  const age: Age = {
    birthDate: {
      year: STARTYEAR - currentAge,
      month: rng.random(12) + 1,
      day: rng.random(28) + 1,
    },
    currentAge,
  };
  entity.setComponent("Age", age);

  // --- Inventory ---
  const speciesDef = GameData.getSpeciesDef(species);
  const inv: Inventory = {
    equippedWeapon: null,
    equippedArmor: null,
    equippedVehicle: null,
    clips: [],
    naturalWeapon: speciesDef?.naturalWeapons[0] ?? "WEAPON_NONE",
    naturalArmor: speciesDef?.naturalArmors[0] ?? "none",
  };

  // Equip weapon from definition (pick first valid based on conditions)
  if (def.weapons.length > 0) {
    // Simple: pick first weapon without a condition, or the first one period
    const weaponDef = def.weapons.find((w) => !w.condition) ?? def.weapons[0];
    if (weaponDef.type && weaponDef.type !== "WEAPON_NONE") {
      try {
        const weaponEntity = createItem(weaponDef.type, registry);
        inv.equippedWeapon = weaponEntity.guid;

        // Create clips if specified
        if (weaponDef.clipType && weaponDef.ammoCount) {
          for (let i = 0; i < weaponDef.ammoCount; i++) {
            const clipEntity = createItem(weaponDef.clipType, registry);
            inv.clips.push(clipEntity.guid);
          }
        }
      } catch {
        // Weapon def doesn't exist in items.json — skip
      }
    }
  }

  // Equip armor from definition
  if (def.armor) {
    try {
      const armorEntity = createItem(def.armor, registry);
      inv.equippedArmor = armorEntity.guid;
    } catch {
      // Armor def doesn't exist — skip
    }
  }

  entity.setComponent("Inventory", inv);

  return entity;
}

function getAgeRange(ageStr: string): [number, number] {
  switch (ageStr) {
    case "DOGYEARS":
      return [2, 7];
    case "CHILD":
      return [7, 10];
    case "TEENAGER":
      return [14, 17];
    case "YOUNGADULT":
      return [18, 35];
    case "MATURE":
      return [20, 59];
    case "GRADUATE":
      return [26, 59];
    case "MIDDLEAGED":
      return [35, 59];
    case "SENIOR":
      return [65, 94];
    default: {
      // Try parsing "18-57" format
      const match = ageStr.match(/^(\d+)-(\d+)$/);
      if (match) return [Number(match[1]), Number(match[2])];
      return [18, 57]; // Default
    }
  }
}
