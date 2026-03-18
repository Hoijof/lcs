import type { GameRNG } from "@/engine/core/random";
import { GameData } from "@/engine/data/gameData";
import type { Entity, EntityRegistry } from "@/engine/ecs/entity";
import { EntityType } from "@/engine/types/enums";
import type {
  Armor,
  Clip,
  Loot,
  Vehicle,
  Weapon,
} from "@/engine/types/interfaces";

export function createItem(
  defId: string,
  registry: EntityRegistry,
  rng?: GameRNG,
): Entity {
  const def = GameData.getItemDef(defId);
  if (!def) throw new Error(`Unknown item definition: ${defId}`);

  const entity = registry.createEntity(EntityType.ITEM, defId);

  if (def.weapon) {
    const weapon: Weapon = {
      legality: def.weapon.legality ?? 2,
      size: def.weapon.size ?? 15,
      bashStrengthMod: def.weapon.bashStrengthMod ?? 100,
      defaultClip: def.weapon.defaultClip ?? null,
      attacks: def.weapon.attacks ?? [],
      flags: new Set(def.weapon.flags ?? []),
    };
    entity.setComponent("Weapon", weapon);
  }

  if (def.armor) {
    const armor: Armor = {
      makeDifficulty: def.armor.makeDifficulty ?? 0,
      makePrice: def.armor.makePrice ?? 0,
      stealthValue: def.armor.stealthValue ?? 0,
      professionalism: def.armor.professionalism ?? 2,
      concealWeaponSize: def.armor.concealWeaponSize ?? 5,
      qualityLevels: def.armor.qualityLevels ?? 4,
      durability: def.armor.durability ?? 10,
      quality: def.armor.qualityLevels ?? 4, // Start at max quality
      bodyCovering: def.armor.bodyCovering ?? [],
      protection: def.armor.protection ?? {},
      flags: new Set(def.armor.flags ?? []),
    };
    entity.setComponent("Armor", armor);
  }

  if (def.clip) {
    const clip: Clip = {
      ammoType: def.clip.ammoType,
      ammo: def.clip.ammo,
      maxAmmo: def.clip.ammo,
      legality: def.clip.legality ?? 2,
    };
    entity.setComponent("Clip", clip);
  }

  if (def.loot) {
    const loot: Loot = {
      fenceValue: def.loot.fenceValue ?? 0,
      flags: new Set(def.loot.flags ?? []),
      evidence: def.loot.evidence
        ? {
            affectedIssues: (def.loot.evidence.affectedIssues ?? []) as any[],
            description: def.loot.evidence.description ?? "",
          }
        : undefined,
    };
    entity.setComponent("Loot", loot);
  }

  if (def.vehicle) {
    const v = def.vehicle;
    const vehicle: Vehicle = {
      yearStart: v.year[0],
      yearEnd: v.year[1],
      color:
        rng && v.colors?.length
          ? v.colors[rng.random(v.colors.length)]
          : (v.colors?.[0] ?? ""),
      driveBonus: v.driveBonus ?? 0,
      dodgeBonus: v.dodgeBonus ?? 0,
      attackBonus: v.attackBonus ?? 0,
      armorLow: v.armor[0],
      armorHigh: v.armor[1],
      armorMidpoint: v.armor[2],
      stealDifficulty: v.stealing?.difficulty ?? 0,
      stealJuice: v.stealing?.juice ?? 0,
      stealHeat: v.stealing?.heat ?? 0,
      senseAlarmChance: v.stealing?.senseAlarm ?? 0,
      touchAlarmChance: v.stealing?.touchAlarm ?? 0,
    };
    entity.setComponent("Vehicle", vehicle);
  }

  return entity;
}
