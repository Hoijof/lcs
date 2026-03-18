/**
 * XML→JSON Conversion Script
 *
 * Reads all 13 XML data files from LCS_Unity/Assets/StreamingAssets/XML/
 * and writes 13 JSON files to data/ matching TypeScript interfaces in
 * engine/types/interfaces.ts.
 *
 * Run: bun run convert-xml
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { XMLParser } from "fast-xml-parser";

const XML_DIR = join(
  import.meta.dirname ?? __dirname,
  "..",
  "LCS_Unity",
  "Assets",
  "StreamingAssets",
  "XML",
);
const DATA_DIR = join(import.meta.dirname ?? __dirname, "..", "data");

// Ensure data directory exists
mkdirSync(DATA_DIR, { recursive: true });

// Parser config
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
  isArray: (name) =>
    [
      "flag",
      "skill",
      "attribute",
      "weapon",
      "encounter",
      "loot",
      "view",
      "crime",
      "site",
      "part",
      "organ",
      "name",
      "encounter_name",
      "item",
      "method",
      "department",
      "attack",
      "district",
      "state",
      "location",
      "creaturetype",
      "law",
      "storytype",
      "special",
      "sitemap",
      "body",
      "bodyPart",
      "color",
      "city",
      "action",
      "variant",
      "description",
      "affectedissue",
      "evidence",
      "image",
      "imageset",
      "naturalweapon",
      "naturalarmor",
      "disguise",
      "partial_disguise",
      "conservativetext",
      "issuetext",
      "liberaltext",
    ].includes(name),
});

// Helper: parse "5-10" → [5, 10], "10" → [10, 10]
function parseRange(value: string | number): [number, number] {
  if (typeof value === "number") return [value, value];
  const str = String(value);
  if (str.includes("-")) {
    // Handle negative numbers: only split on "-" that isn't at position 0
    const match = str.match(/^(-?\d+)-(\d+)$/);
    if (match) return [Number(match[1]), Number(match[2])];
  }
  const n = Number(str);
  return [n, n];
}

// Helper: ensure value is always an array
function ensureArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

// Helper: parse single number or range to number | [number, number]
function parseNumberOrRange(
  value: string | number | undefined,
): number | [number, number] {
  if (value === undefined) return 0;
  const range = parseRange(value);
  return range[0] === range[1] ? range[0] : range;
}

// Helper: unwrap array to single value (for fields that isArray forces to array)
function single<T>(value: T | T[]): T {
  return Array.isArray(value) ? value[0] : value;
}

function num(value: unknown, def = 0): number {
  if (value === undefined || value === null) return def;
  const n = Number(value);
  return Number.isNaN(n) ? def : n;
}

function str(value: unknown, def = ""): string {
  if (value === undefined || value === null) return def;
  return String(value);
}

function readXml(filename: string): unknown {
  const raw = readFileSync(join(XML_DIR, filename), "utf-8");
  return parser.parse(raw);
}

function writeJson(filename: string, data: unknown): void {
  writeFileSync(join(DATA_DIR, filename), JSON.stringify(data, null, 2));
}

// ============================================================
// CreatureDefs.xml → creatures.json
// ============================================================
function convertCreatures(): Record<string, unknown> {
  const xml = readXml("CreatureDefs.xml") as any;
  const creatures: Record<string, unknown> = {};

  for (const c of ensureArray(xml.creatures.creaturetype)) {
    const id = c["@_idname"];

    // Parse attributes
    const attributes: Record<string, [number, number]> = {};
    for (const attr of ensureArray(c.attributes?.attribute)) {
      const type = attr.type || attr;
      const value = attr.value || "1-10";
      attributes[type] = parseRange(value);
    }

    // Parse skills
    const skills: Record<string, number> = {};
    for (const sk of ensureArray(c.skills?.skill)) {
      if (sk.type && sk.value !== undefined) {
        const range = parseRange(sk.value);
        // Store as max of range for skill defs
        skills[sk.type] = range[1] !== range[0] ? range[1] : range[0];
      }
    }

    // Parse weapons
    const weapons: unknown[] = [];
    for (const w of ensureArray(c.weapon)) {
      const wObj: Record<string, unknown> = {
        type: w.type || w,
      };
      if (w["@_condition"]) wObj.condition = w["@_condition"];
      if (w["@_weight"]) wObj.weight = num(w["@_weight"]);
      if (w.ammo_count) wObj.ammoCount = num(w.ammo_count);
      if (w.cliptype) wObj.clipType = w.cliptype;
      weapons.push(wObj);
    }

    // Parse armor - take first string or first object
    let armor: string | null = null;
    const armorRaw = c.armor;
    if (typeof armorRaw === "string") {
      armor = armorRaw;
    } else if (Array.isArray(armorRaw) && armorRaw.length > 0) {
      // Take first entry - could be string or object with @_condition
      const first = armorRaw.find(
        (a: any) =>
          typeof a === "string" || (typeof a === "object" && !a["@_condition"]),
      );
      if (first) {
        armor = typeof first === "string" ? first : first["#text"] || null;
      } else {
        // All have conditions - take first one
        const f = armorRaw[0];
        armor = typeof f === "string" ? f : f["#text"] || null;
      }
    } else if (armorRaw && typeof armorRaw === "object") {
      armor = armorRaw["#text"] || null;
    }

    // Parse gender and transChance
    let gender = "RANDOM";
    let transChance: number | undefined;
    if (c.gender) {
      if (typeof c.gender === "object") {
        gender = c.gender["#text"] || "RANDOM";
        if (c.gender["@_transchance"])
          transChance = num(c.gender["@_transchance"]);
      } else {
        gender = String(c.gender);
      }
    }

    // Parse work locations
    const workLocations: string[] = [];
    if (c.work_location) {
      for (const loc of ensureArray(c.work_location.location)) {
        workLocations.push(String(loc));
      }
    }

    // Parse sleeper
    let sleeper: Record<string, unknown> | undefined;
    if (c.sleeper) {
      const s = c.sleeper;
      sleeper = {
        power: num(s.power, 2),
        embezzle: num(s.embezzle, 500),
        views: ensureArray(s.views?.view).map(String),
        bonusSkills: ensureArray(s.skills?.skill).map(String),
      };
      if (s.snoop) {
        sleeper.snoopLoot = [
          {
            item: String(s.snoop.loot),
            ...(s.snoop.law ? { condition: String(s.snoop.law) } : {}),
          },
        ];
      }
    }

    // Parse portrait
    let portrait: Record<string, unknown> | undefined;
    if (c.portrait) {
      portrait = {
        flags: ensureArray(c.portrait.portrait_flags?.flag).map(String),
      };
      if (c.portrait.min_accessories) {
        portrait.minAccessories = num(c.portrait.min_accessories);
      }
    }

    // Parse flags
    const flags = ensureArray(c.flags?.flag).map(String);

    const def: Record<string, unknown> = {
      typeName: str(c.type_name, id),
      encounterNames: ensureArray(c.encounter_name).map(String),
      alignment: str(c.alignment, "PUBLIC_MOOD"),
      gender,
      age: str(c.age, "MATURE"),
      species: str(c.species, "HUMAN"),
      money: c.money ? parseRange(c.money) : [20, 40],
      attributePoints: c.attribute_points
        ? parseNumberOrRange(c.attribute_points)
        : 40,
      attributes,
      skills,
      weapons,
      armor,
      flags,
      stealthDifficulty: str(c.stealth_difficulty, "EASY"),
      disguiseDifficulty: str(c.disguise_difficulty, "EASY"),
    };

    // Optional fields
    if (c.juice) def.juice = parseRange(c.juice);
    if (c.infiltration) def.infiltration = parseRange(c.infiltration);
    if (workLocations.length > 0) def.workLocations = workLocations;
    if (transChance !== undefined) def.transChance = transChance;
    if (portrait) def.portrait = portrait;
    if (sleeper) def.sleeper = sleeper;

    // encounterNames default to typeName if empty
    if ((def.encounterNames as string[]).length === 0) {
      def.encounterNames = [def.typeName as string];
    }

    creatures[id] = def;
  }

  return creatures;
}

// ============================================================
// ItemDefs.xml → items.json
// ============================================================
function convertItems(): Record<string, unknown> {
  const xml = readXml("ItemDefs.xml") as any;
  const items: Record<string, unknown> = {};

  for (const item of ensureArray(xml.itemDefs.item)) {
    const id = item["@_idname"];
    const itemName = single(item.name);
    const itemShortName = item.shortname || itemName;
    const def: Record<string, unknown> = {
      name: str(itemName),
      shortName: str(itemShortName),
    };

    if (item.icon) def.icon = str(item.icon);

    // Weapon
    if (item.weapon) {
      const w = Array.isArray(item.weapon) ? item.weapon[0] : item.weapon;
      def.weapon = {
        legality: num(w.legality, 2),
        size: num(w.size, 15),
        bashStrengthMod: num(w.bashstrengthmod, 100),
        attacks: ensureArray(w.attacks?.attack).map(String),
        flags: ensureArray(w.flags?.flag).map(String),
        ...(w.default_clip ? { defaultClip: str(w.default_clip) } : {}),
      };
    }

    // Armor
    if (item.armor) {
      const a = item.armor;
      const armorDef: Record<string, unknown> = {
        makeDifficulty: num(a.make_difficulty, 0),
        makePrice: num(a.make_price, 0),
        stealthValue: num(a.stealth_value, 0),
        professionalism: num(a.professionalism, 2),
        concealWeaponSize: num(a.conceal_weapon_size, 5),
        qualityLevels: num(a.qualitylevels, 4),
        durability: num(a.durability, 10),
        flags: ensureArray(a.flags?.flag).map(String),
      };

      // Body covering
      if (a.body_covering !== undefined) {
        armorDef.bodyCovering = ensureArray(a.body_covering?.part).map(String);
      } else {
        armorDef.bodyCovering = ["HUMAN_TORSO", "HUMAN_ARM", "HUMAN_LEG"];
      }

      // Armor protection values
      if (a.armor) {
        const protection: Record<string, number> = {};
        const armorProtection = a.armor;
        if (
          typeof armorProtection === "object" &&
          !Array.isArray(armorProtection)
        ) {
          for (const [key, val] of Object.entries(armorProtection)) {
            if (!key.startsWith("@_")) {
              protection[key] = num(val);
            }
          }
        }
        if (Object.keys(protection).length > 0) {
          armorDef.protection = protection;
        }
      }

      // Appropriate weapons
      if (a.appropriate_weapon) {
        armorDef.appropriateWeapons = ensureArray(
          a.appropriate_weapon.weapon,
        ).map(String);
      }

      // Interrogation
      if (a.interrogation) {
        armorDef.interrogation = {
          basePower: num(a.interrogation.basepower, 0),
          assaultBonus: num(a.interrogation.assaultbonus, 0),
          drugBonus: num(a.interrogation.drugbonus, 0),
        };
      }

      def.armor = armorDef;
    }

    // Clip
    if (item.clip) {
      def.clip = {
        ammoType: str(item.clip.ammotype),
        ammo: num(item.clip.ammo, 1),
        legality: num(item.clip.legality, 2),
      };
    }

    // Vehicle
    if (item.vehicle) {
      const v = item.vehicle;
      def.vehicle = {
        year: [num(v.year?.start_at_year, 0), num(v.year?.add_random, 0)] as [
          number,
          number,
        ],
        colors: ensureArray(v.colors?.color).map(String),
        driveBonus: {
          base: num(v.drivebonus?.base, 0),
          skillFactor: num(v.drivebonus?.skillfactor, 1),
          softLimit: num(v.drivebonus?.softlimit, 8),
          hardLimit: num(v.drivebonus?.hardlimit, 99),
        },
        dodgeBonus: {
          base: num(v.dodgebonus?.base, 0),
          skillFactor: num(v.dodgebonus?.skillfactor, 1),
          softLimit: num(v.dodgebonus?.softlimit, 8),
          hardLimit: num(v.dodgebonus?.hardlimit, 99),
        },
        attackBonus: {
          driver: num(v.attackbonus?.driver, -2),
          passenger: num(v.attackbonus?.passenger, 0),
        },
        armor: [
          str(v.armor?.low_armor, "5"),
          str(v.armor?.high_armor, "1"),
          num(v.armor?.armor_midpoint, 50),
        ],
        stealing: {
          difficulty: num(v.stealing?.difficulty_to_find, 1),
          juice: num(v.stealing?.juice, 0),
          heat: num(v.stealing?.extra_heat, 0),
          senseAlarm: num(v.stealing?.sense_alarm_chance, 0),
          touchAlarm: num(v.stealing?.touch_alarm_chance, 0),
        },
      };
    }

    // Loot
    if (item.loot) {
      const l = item.loot;
      const lootDef: Record<string, unknown> = {
        fenceValue: num(l.fencevalue, 0),
        flags: ensureArray(l.flags?.flag).map(String),
      };

      // Evidence
      if (l.evidence) {
        const evidenceEntries: unknown[] = [];
        for (const ev of ensureArray(l.evidence)) {
          const entry: Record<string, unknown> = {};
          const affectedIssues: { issue: string; strength: number }[] = [];
          for (const ai of ensureArray(ev.affectedissue)) {
            affectedIssues.push({
              issue: str(ai.issue),
              strength: num(ai.strength),
            });
          }
          if (affectedIssues.length > 0) entry.affectedIssues = affectedIssues;
          if (ev.description) {
            entry.descriptions = ensureArray(ev.description).map(String);
          }
          if (ev.offendedgroup) entry.offendedGroup = str(ev.offendedgroup);
          if (ev.lawbroken) entry.lawBroken = str(ev.lawbroken);
          evidenceEntries.push(entry);
        }
        if (evidenceEntries.length > 0) lootDef.evidence = evidenceEntries;
      }

      def.loot = lootDef;
    }

    items[id] = def;
  }

  return items;
}

// ============================================================
// AttackDefs.xml → attacks.json
// ============================================================
function convertAttacks(): Record<string, unknown> {
  const xml = readXml("AttackDefs.xml") as any;
  const attacks: Record<string, unknown> = {};

  for (const a of ensureArray(xml.attackDefs.attack)) {
    const id = a["@_idname"];

    const def: Record<string, unknown> = {
      attackDescription: str(a.attack_description, "assaults"),
      hitDescription: str(a.hit_description, "striking"),
      hitPunctuation: str(a.hit_punctuation, "."),
      skill: str(a.skill, "MARTIAL_ARTS"),
      accuracyBonus: num(a.accuracy_bonus, 0),
      numberAttacks: num(a.number_attacks, 1),
      strengthMin: num(a.strength_min, 5),
      strengthMax: num(a.strength_max, 10),
      fixedDamage: num(a.fixed_damage, 1),
      randomDamage: num(a.random_damage, 1),
      severType: str(a.severtype, "NONE"),
      armorPiercing: num(a.armorpiercing, 0),
      damageType: str(a.damage_type, "BRUISE"),
      fireChance: num(a.fire?.chance, 0),
      flags: ensureArray(a.flags?.flag).map(String),
    };

    if (a.ammotype) def.ammoType = str(a.ammotype);
    if (a.successive_attacks_difficulty)
      def.successiveAttacksDifficulty = num(a.successive_attacks_difficulty, 0);
    if (a.no_damage_reduction_for_limbs_chance)
      def.noDamageReductionForLimbsChance = num(
        a.no_damage_reduction_for_limbs_chance,
        0,
      );

    // Critical
    if (a.critical) {
      const crit: Record<string, unknown> = {
        chance: num(a.critical.chance, 0),
        hitsRequired: num(a.critical.hits_required, 1),
      };
      if (a.critical.fixed_damage !== undefined)
        crit.fixedDamage = num(a.critical.fixed_damage);
      if (a.critical.random_damage !== undefined)
        crit.randomDamage = num(a.critical.random_damage);
      if (a.critical.severtype) crit.severType = str(a.critical.severtype);
      def.critical = crit;
    }

    attacks[id] = def;
  }

  return attacks;
}

// ============================================================
// LocationDefs.xml → locations.json
// ============================================================
function convertLocations(): Record<string, unknown> {
  const xml = readXml("LocationDefs.xml") as any;
  const locations: Record<string, unknown> = {};

  for (const loc of ensureArray(xml.locations.location)) {
    const id = loc["@_idname"];

    // Parse names
    const names: unknown[] = [];
    for (const n of ensureArray(loc.name)) {
      if (typeof n === "string") {
        names.push({ name: n });
      } else if (n && typeof n === "object") {
        const nameObj: Record<string, unknown> = {
          name: n["#text"] || "",
        };
        if (n["@_shortname"]) nameObj.shortName = n["@_shortname"];
        if (n["@_condition"]) nameObj.condition = n["@_condition"];
        names.push(nameObj);
      }
    }

    const def: Record<string, unknown> = { names };

    // CCS name
    if (loc.ccsname) def.ccsName = str(loc.ccsname);

    // Hidden
    if (loc.hide) def.hidden = str(loc.hide);

    // Hospital
    if (loc.hospital) def.hospital = num(loc.hospital);

    // Base
    if (loc.base) {
      def.base = {
        rentPrice: num(loc.base.rentprice, 0),
        secrecy: num(loc.base.secrecy, 0),
        flags: ensureArray(loc.base.flag).map(String),
      };
    }

    // Trouble
    if (loc.trouble) {
      const t = loc.trouble;

      // Encounters
      const encounters: unknown[] = [];
      for (const enc of ensureArray(t.encounters?.encounter)) {
        const e: Record<string, unknown> = {
          type: str(enc.type),
          weight: num(enc.weight, 1),
        };
        if (enc["@_condition"]) e.condition = enc["@_condition"];
        encounters.push(e);
      }

      // Loot tables
      const loot: unknown[] = [];
      for (const lt of ensureArray(t.loot)) {
        const lootItems: unknown[] = [];
        for (const itm of ensureArray(lt.item)) {
          if (typeof itm === "string") {
            lootItems.push({ item: itm });
          } else {
            const li: Record<string, unknown> = {
              item: itm["#text"] || str(itm),
            };
            if (itm["@_condition"]) li.condition = itm["@_condition"];
            lootItems.push(li);
          }
        }
        loot.push({
          weight: num(lt["@_weight"], 1),
          items: lootItems,
        });
      }

      // Disguises
      const disguises: unknown[] = [];
      for (const d of ensureArray(t.disguise)) {
        if (typeof d === "string") {
          disguises.push({ armor: d });
        } else {
          const dObj: Record<string, unknown> = {
            armor: d["#text"] || str(d),
          };
          if (d["@_condition"]) dObj.condition = d["@_condition"];
          disguises.push(dObj);
        }
      }

      // Partial disguises
      for (const d of ensureArray(t.partial_disguise)) {
        if (typeof d === "string") {
          disguises.push({ armor: d, partial: true });
        } else {
          const dObj: Record<string, unknown> = {
            armor: d["#text"] || str(d),
            partial: true,
          };
          if (d["@_condition"]) dObj.condition = d["@_condition"];
          disguises.push(dObj);
        }
      }

      def.trouble = {
        map: str(t.map, "GENERIC_UNSECURE"),
        views: ensureArray(t.views?.view).map(String),
        newsHeader: str(t.newsheader, ""),
        disguises,
        flags: ensureArray(t.flag).map(String),
        loot,
        responseType: str(t.responsetype, "POLICE"),
        encounters,
        ...(t.graffiti ? { graffiti: num(t.graffiti) } : {}),
      };
    }

    // Shop
    if (loc.shop) {
      const s = loc.shop;
      const departments: unknown[] = [];
      for (const dept of ensureArray(s.department)) {
        const items: unknown[] = [];
        for (const itm of ensureArray(dept.item)) {
          items.push({
            idName: str(itm["@_idname"]),
            name: str(itm.text || single(itm.name)),
            price: num(itm.price, 0),
          });
        }
        departments.push({
          name: str(dept["@_name"]),
          items,
        });
      }
      def.shop = {
        flags: ensureArray(s.flag).map(String),
        departments,
      };
    }

    locations[id] = def;
  }

  return locations;
}

// ============================================================
// LawDefs.xml → laws.json
// ============================================================
function convertLaws(): Record<string, unknown> {
  const xml = readXml("LawDefs.xml") as any;

  // Laws
  const laws: Record<string, unknown> = {};
  for (const law of ensureArray(xml.lawDefs.laws?.law)) {
    const id = law["@_idname"];
    const def: Record<string, unknown> = {
      name: str(single(law.name)),
      view: ensureArray(law.view).map(String),
    };

    // Descriptions
    if (law.descriptions) {
      def.descriptions = {
        archconservative: str(law.descriptions.archconservative),
        conservative: str(law.descriptions.conservative),
        moderate: str(law.descriptions.moderate),
        liberal: str(law.descriptions.liberal),
        eliteliberal: str(law.descriptions.eliteliberal),
      };
    }

    // Election text
    if (law.electiontext) {
      def.electionText = {
        liberal: str(law.electiontext.liberal),
        conservative: str(law.electiontext.conservative),
      };
    }

    // Issues talk
    if (law.issuestalk) {
      def.issuesTalk = {
        normal: str(law.issuestalk.normal),
        stupid: str(law.issuestalk.stupid),
        liberal: str(law.issuestalk.liberal),
        rejection: str(law.issuestalk.rejection),
      };
    }

    // Flags
    const flags = ensureArray(law.flags?.flag).map(String);
    if (flags.length > 0) def.flags = flags;

    // Supreme court bias
    if (law.supremecourtbias) {
      def.supremeCourtBias = str(law.supremecourtbias);
    }

    laws[id] = def;
  }

  // Crimes
  const crimes: Record<string, unknown> = {};
  for (const crime of ensureArray(xml.lawDefs.crimes?.crime)) {
    const id = crime["@_idname"];
    const def: Record<string, unknown> = {};

    // Simple crime (no variants)
    if (crime.name) {
      def.name = str(single(crime.name));
      def.severity = num(crime.severity, 0);
      def.degree = str(crime.degree, "MISDEMEANOR");
      if (crime.courtname) def.courtName = str(crime.courtname);
      if (crime.deathsentence)
        def.deathSentence =
          crime.deathsentence === "true" || crime.deathsentence === true;
      if (crime.lifesentence) def.lifeSentence = num(crime.lifesentence);
      if (crime.sentence !== undefined) {
        const sentStr = String(crime.sentence);
        if (sentStr.includes("-")) {
          def.sentence = parseRange(sentStr);
        } else {
          def.sentence = [num(sentStr), num(sentStr)];
        }
      }
    }

    // Condition on the crime itself
    if (crime["@_condition"]) def.condition = crime["@_condition"];

    // Variants
    if (crime.variant) {
      def.variants = ensureArray(crime.variant).map((v: any) => {
        const vDef: Record<string, unknown> = {
          name: str(single(v.name)),
          severity: num(v.severity, 0),
          degree: str(v.degree, "MISDEMEANOR"),
        };
        if (v["@_condition"]) vDef.condition = v["@_condition"];
        if (v.courtname) vDef.courtName = str(v.courtname);
        if (v.deathsentence)
          vDef.deathSentence =
            v.deathsentence === "true" || v.deathsentence === true;
        if (v.lifesentence) vDef.lifeSentence = num(v.lifesentence);
        if (v.sentence !== undefined) {
          const sentStr = String(v.sentence);
          if (sentStr.includes("-")) {
            vDef.sentence = parseRange(sentStr);
          } else {
            vDef.sentence = [num(sentStr), num(sentStr)];
          }
        }
        return vDef;
      });
    }

    crimes[id] = def;
  }

  // Views
  const views: Record<string, unknown> = {};
  for (const view of ensureArray(xml.lawDefs.views?.view)) {
    const id = view["@_idname"];
    const def: Record<string, unknown> = {
      name: str(single(view.name)),
    };

    // Issue text (may have conditions)
    const issueTexts = ensureArray(view.issuetext);
    if (issueTexts.length > 0) {
      def.issueText = issueTexts.map((t: any) => {
        if (typeof t === "string") return { text: t };
        return {
          text: t["#text"] || "",
          ...(t["@_condition"] ? { condition: t["@_condition"] } : {}),
        };
      });
    }

    // Liberal text (may have conditions)
    const liberalTexts = ensureArray(view.liberaltext);
    if (liberalTexts.length > 0) {
      def.liberalText = liberalTexts.map((t: any) => {
        if (typeof t === "string") return { text: t };
        return {
          text: t["#text"] || "",
          ...(t["@_condition"] ? { condition: t["@_condition"] } : {}),
        };
      });
    }

    // Conservative text (may have conditions)
    const conservativeTexts = ensureArray(view.conservativetext);
    if (conservativeTexts.length > 0) {
      def.conservativeText = conservativeTexts.map((t: any) => {
        if (typeof t === "string") return { text: t };
        return {
          text: t["#text"] || "",
          ...(t["@_condition"] ? { condition: t["@_condition"] } : {}),
        };
      });
    }

    // Protest
    if (view.protest) {
      const p: Record<string, unknown> = {};
      if (view.protest.text) p.text = str(view.protest.text);
      if (view.protest.singletext) p.singleText = str(view.protest.singletext);
      if (view.protest.law) p.law = str(view.protest.law);
      if (view.protest.crime) {
        // Crime may have condition attribute
        if (typeof view.protest.crime === "string") {
          p.crime = str(view.protest.crime);
        } else if (view.protest.crime["#text"]) {
          p.crime = view.protest.crime["#text"];
          if (view.protest.crime["@_condition"]) {
            p.crimeCondition = view.protest.crime["@_condition"];
          }
        }
      }
      def.protest = p;
    }

    if (view.recruitprop) def.recruitProp = str(view.recruitprop);
    if (view.broadcasttext) def.broadcastText = str(view.broadcasttext);

    views[id] = def;
  }

  // Execution methods
  const executionMethods: Record<string, string[]> = {
    cruelAndUnusual: ensureArray(
      xml.lawDefs.executionmethods?.cruelandunusual?.method,
    ).map(String),
    standard: ensureArray(xml.lawDefs.executionmethods?.standard?.method).map(
      String,
    ),
    supposedlyPainless: ensureArray(
      xml.lawDefs.executionmethods?.supposedlypainless?.method,
    ).map(String),
  };

  return { laws, crimes, views, executionMethods };
}

// ============================================================
// BodyDefs.xml → bodies.json
// ============================================================
function convertBodies(): Record<string, unknown> {
  const xml = readXml("BodyDefs.xml") as any;

  // Organs
  const organs: Record<string, unknown> = {};
  for (const org of ensureArray(xml.BodyDefs.organs?.organ)) {
    const id = org["@_idname"];
    const def: Record<string, unknown> = {
      name: str(single(org.name)),
      bleed: num(org.bleed, 0),
      maxHealth: num(org.maxhealth, 100),
      fightPenalty: num(org.fightpenalty, 0),
      clinicTime: num(org.clinictime, 0),
      healDifficulty: num(org.healdiff, 14),
      damageRequired: str(org.damagerequired, "NONE"),
      flags: ensureArray(org.flags?.flag).map(String),
    };

    if (org.pluralname) def.pluralName = str(org.pluralname);
    if (org.damagedadjective) def.damagedAdjective = str(org.damagedadjective);

    // Damage verbs
    if (org.damageverbs) {
      const verbs: Record<string, string> = {};
      for (const [key, val] of Object.entries(org.damageverbs)) {
        if (!key.startsWith("@_")) {
          verbs[key] = String(val);
        }
      }
      if (Object.keys(verbs).length > 0) def.damageVerbs = verbs;
    }

    // Attributes
    if (org.attributes) {
      const attrs: Record<string, number> = {};
      for (const attr of ensureArray(org.attributes.attribute)) {
        if (typeof attr === "string") {
          // attribute without value attr defaults to 1
          attrs[attr] = 1;
        } else if (attr["#text"]) {
          attrs[attr["#text"]] = num(attr["@_value"], 1);
        }
      }
      if (Object.keys(attrs).length > 0) def.attributes = attrs;
    }

    organs[id] = def;
  }

  // Body Parts
  const bodyParts: Record<string, unknown> = {};
  for (const bp of ensureArray(xml.BodyDefs.bodyParts?.bodyPart)) {
    const id = bp["@_idname"];
    const def: Record<string, unknown> = {
      name: str(single(bp.name)),
      size: num(bp.size, 1),
      severAmount: num(bp.severamount, 100),
      flags: ensureArray(bp.flags?.flag).map(String),
    };

    if (bp.sneakname) def.sneakName = str(bp.sneakname);
    if (bp.armorname) def.armorName = str(bp.armorname);

    // Organs
    const orgList: unknown[] = [];
    for (const org of ensureArray(bp.organs?.organ)) {
      const orgEntry: Record<string, unknown> = {};
      if (typeof org === "string") {
        orgEntry.id = org;
        orgEntry.count = 1;
      } else {
        orgEntry.id = org["#text"] || str(org);
        orgEntry.count = num(org["@_count"], 1);
        if (org["@_prefix"]) orgEntry.prefix = str(org["@_prefix"]);
        if (org["@_names"]) orgEntry.names = str(org["@_names"]);
      }
      orgList.push(orgEntry);
    }
    def.organs = orgList;

    bodyParts[id] = def;
  }

  // Species
  const species: Record<string, unknown> = {};
  for (const body of ensureArray(xml.BodyDefs.species?.body)) {
    const id = body["@_idname"];
    const def: Record<string, unknown> = {
      name: str(single(body.name)),
      oldAge: num(body.oldage, 60),
      naturalWeapons: ensureArray(body.naturalweapon).map(String),
      naturalArmors: ensureArray(body.naturalarmor).map(String),
    };

    // Images
    const images = ensureArray(body.image).map(String);
    if (images.length > 0) def.images = images;

    // Parts
    const parts: unknown[] = [];
    for (const p of ensureArray(body.parts?.part)) {
      const pEntry: Record<string, unknown> = {};
      if (typeof p === "string") {
        pEntry.id = p;
        pEntry.location = "MID";
        pEntry.count = 1;
      } else {
        pEntry.id = p["#text"] || str(p);
        pEntry.location = str(p["@_location"], "MID");
        pEntry.count = str(p["@_count"], "1");
        if (p["@_prefix"]) pEntry.prefix = str(p["@_prefix"]);
        if (p["@_names"]) pEntry.names = str(p["@_names"]);
      }
      parts.push(pEntry);
    }
    def.parts = parts;

    species[id] = def;
  }

  return { organs, bodyParts, species };
}

// ============================================================
// NationDefs.xml → nation.json
// ============================================================
function convertNation(): Record<string, unknown> {
  const xml = readXml("NationDefs.xml") as any;
  const nation = xml.nations.nation[0] || xml.nations.nation;

  // States
  const states: unknown[] = [];
  for (const s of ensureArray(nation.states?.state)) {
    states.push({
      name: str(single(s.name)),
      shortName: str(s.shortname),
      congress: num(s.congress),
      electoralVotes: num(s.electoralvotes),
      alignment: num(s.alignment),
      population: num(s.population),
      voteOrder: num(s.voteorder),
      flags: ensureArray(s.flags?.flag).map(String),
    });
  }

  // Cities
  const cities: unknown[] = [];
  for (const c of ensureArray(nation.locations?.city)) {
    const districts: unknown[] = [];
    for (const d of ensureArray(c.district)) {
      districts.push({
        name: str(single(d.name)),
        sites: ensureArray(d.sites?.site).map(String),
        flags: ensureArray(d.flags?.flag).map(String),
      });
    }
    cities.push({
      idName: str(c["@_idname"]),
      name: str(single(c.name)),
      shortName: str(c.shortname),
      districts,
    });
  }

  // Parties
  const parties: Record<string, string> = {};
  if (nation.parties) {
    for (const [key, val] of Object.entries(nation.parties)) {
      if (!key.startsWith("@_")) {
        parties[key] = String(val);
      }
    }
  }

  return {
    name: str(single(nation.name)),
    shortName: str(nation.shortname),
    adjective: str(nation.adjective),
    capital: str(nation.capital),
    supremeCourtSeats: num(nation.supremecourtseats, 9),
    parties,
    states,
    cities,
  };
}

// ============================================================
// NameList.xml → names.json
// ============================================================
function convertNames(): Record<string, unknown> {
  const xml = readXml("NameList.xml") as any;

  // Surnames are split into regular and archconservative sections
  const surnamesRegular = ensureArray(xml.names.surnames?.regular?.name).map(
    String,
  );
  const surnamesArchconservative = ensureArray(
    xml.names.surnames?.archconservative?.name,
  ).map(String);

  // First names patriarch section (used for WHITEMALEPATRIARCH gender)
  const firstNamesPatriarch = ensureArray(
    xml.names.first_names?.patriarch?.name,
  ).map(String);

  return {
    firstNamesMale: ensureArray(xml.names.first_names?.male?.name).map(String),
    firstNamesFemale: ensureArray(xml.names.first_names?.female?.name).map(
      String,
    ),
    firstNamesNeutral: ensureArray(xml.names.first_names?.neutral?.name).map(
      String,
    ),
    firstNamesPatriarch: firstNamesPatriarch,
    surnames: surnamesRegular,
    surnamesArchconservative: surnamesArchconservative,
  };
}

// ============================================================
// NewsDefs.xml → news.json
// ============================================================
function convertNews(): Record<string, unknown> {
  const xml = readXml("NewsDefs.xml") as any;

  // Site actions
  const siteActions: Record<string, unknown> = {};
  for (const a of ensureArray(xml.newsdefs.siteactions?.action)) {
    const id = a["@_idname"];
    const def: Record<string, unknown> = {
      priority: num(a.priority, 0),
    };
    if (a.cap !== undefined) def.cap = num(a.cap);
    if (a.violence !== undefined) def.violence = num(a.violence);
    if (a.politics !== undefined) def.politics = num(a.politics);
    if (a.text) def.text = str(a.text);
    if (a.guardiantext) def.guardianText = str(a.guardiantext);
    def.flags = ensureArray(a.flag).map(String);
    siteActions[id] = def;
  }

  // Story types
  const storyTypes: Record<string, unknown> = {};
  for (const s of ensureArray(xml.newsdefs.storytypes?.storytype)) {
    const id = s["@_idname"];
    const def: Record<string, unknown> = {
      priority: num(s.priority, 0),
    };
    if (s.headline) def.headline = str(s.headline);
    if (s.guardianheadline) def.guardianHeadline = str(s.guardianheadline);
    if (s.text) def.text = str(s.text);
    if (s.guardiantext) def.guardianText = str(s.guardiantext);
    def.flags = ensureArray(s.flag).map(String);
    storyTypes[id] = def;
  }

  return { siteActions, storyTypes };
}

// ============================================================
// BaseDefs.xml → base.json
// ============================================================
function convertBase(): Record<string, unknown> {
  const xml = readXml("BaseDefs.xml") as any;

  // Vars
  const vars: Record<string, number> = {};
  if (xml.definitions.vars) {
    for (const [key, val] of Object.entries(xml.definitions.vars)) {
      if (!key.startsWith("@_")) {
        vars[key] = num(val);
      }
    }
  }

  // Attributes
  const attributes: Record<string, unknown> = {};
  for (const attr of ensureArray(
    xml.definitions.creatureAttributes?.attribute,
  )) {
    const id = attr["@_idname"];
    attributes[id] = {
      name: str(single(attr.name)),
    };
  }

  // Skills
  const skills: Record<string, unknown> = {};
  for (const sk of ensureArray(xml.definitions.skills?.skill)) {
    const id = sk["@_idname"];
    skills[id] = {
      name: str(single(sk.name)),
      category: str(sk.category),
      associatedAttribute: str(sk.associatedAttribute),
      flags: ensureArray(sk.flags?.flag).map(String),
    };
  }

  return { vars, attributes, skills };
}

// ============================================================
// LocationGenDefs.xml → locationGen.json
// ============================================================
function convertLocationGen(): Record<string, unknown> {
  const xml = readXml("LocationGenDefs.xml") as any;
  const locationGen: Record<string, unknown> = {};

  for (const sm of ensureArray(xml.defs.sitemap)) {
    const id = sm["@_idname"];
    const def: Record<string, unknown> = {};

    if (sm.use) def.use = str(sm.use);

    // Collect all elements in order
    const elements: unknown[] = [];

    // Possible element types: tile, script, special, unique, nonunique
    for (const elemType of [
      "tile",
      "script",
      "special",
      "unique",
      "nonunique",
    ]) {
      const items = sm[elemType];
      if (!items) continue;
      const arr = Array.isArray(items) ? items : [items];
      for (const item of arr) {
        const elem: Record<string, unknown> = {
          type: elemType,
          name: str(item["@_name"]),
        };
        if (item["@_overwrite"] !== undefined)
          elem.overwrite = item["@_overwrite"] === "true";

        // Coordinate fields
        for (const coord of [
          "xstart",
          "xend",
          "ystart",
          "yend",
          "zstart",
          "zend",
          "x",
          "y",
          "z",
          "X",
        ]) {
          if (item[coord] !== undefined) {
            const key = coord === "X" ? "x" : coord;
            elem[key] = num(item[coord]);
          }
        }

        if (item.freq !== undefined) elem.freq = num(item.freq);

        // Arguments
        if (item.arguments) {
          const args: Record<string, unknown> = {};
          for (const [key, val] of Object.entries(item.arguments)) {
            if (!key.startsWith("@_")) {
              args[key] = num(val);
            }
          }
          elem.arguments = args;
        }

        elements.push(elem);
      }
    }

    def.elements = elements;
    locationGen[id] = def;
  }

  return locationGen;
}

// ============================================================
// PortraitDefs.xml → portraits.json
// ============================================================
function convertPortraits(): unknown[] {
  const xml = readXml("PortraitDefs.xml") as any;
  const portraits: unknown[] = [];

  function convertPart(p: any): Record<string, unknown> {
    const def: Record<string, unknown> = {
      idName: str(p["@_idname"]),
    };

    if (p.class) def.class = str(p.class);
    if (p.weight !== undefined) def.weight = num(p.weight, 20);

    // Imagesets
    const imagesets: unknown[] = [];
    for (const is of ensureArray(p.imageset)) {
      const iset: Record<string, unknown> = {};
      if (is.image) {
        const imgs = ensureArray(is.image);
        iset.image = imgs.length === 1 ? String(imgs[0]) : imgs.map(String);
      }
      if (is.image2) iset.image2 = str(is.image2);
      if (is.mask) iset.mask = str(is.mask);
      if (is.mask2) iset.mask2 = str(is.mask2);
      imagesets.push(iset);
    }
    if (imagesets.length > 0) def.imagesets = imagesets;

    // Flags
    const flags = ensureArray(p.flags?.flag).map(String);
    if (flags.length > 0) def.flags = flags;

    // Extra flags
    const extraFlags = ensureArray(p.extra_flags?.flag).map(String);
    if (extraFlags.length > 0) def.extraFlags = extraFlags;

    // Accessories
    if (p.accessories) {
      const accessories: unknown[] = [];
      for (const acc of ensureArray(p.accessories.part)) {
        accessories.push(convertPart(acc));
      }
      if (accessories.length > 0) def.accessories = accessories;
    }

    return def;
  }

  for (const p of ensureArray(xml.portraitDefs.part)) {
    portraits.push(convertPart(p));
  }

  return portraits;
}

// ============================================================
// MapSpecialDefs.xml → mapSpecials.json
// ============================================================
function convertMapSpecials(): Record<string, unknown> {
  const xml = readXml("MapSpecialDefs.xml") as any;
  const mapSpecials: Record<string, unknown> = {};

  for (const sp of ensureArray(xml.specials.special)) {
    const id = sp["@_idname"];
    const def: Record<string, unknown> = {};

    // Preserve the raw interact/entry tree structure
    if (sp.interact) def.interact = sp.interact;
    if (sp.entry) def.entry = sp.entry;

    mapSpecials[id] = def;
  }

  return mapSpecials;
}

// ============================================================
// Main
// ============================================================
console.log("Converting XML data files to JSON...\n");

const creatures = convertCreatures();
writeJson("creatures.json", creatures);
console.log(`  creatures.json: ${Object.keys(creatures).length} entries`);

const items = convertItems();
writeJson("items.json", items);
console.log(`  items.json: ${Object.keys(items).length} entries`);

const attacks = convertAttacks();
writeJson("attacks.json", attacks);
console.log(`  attacks.json: ${Object.keys(attacks).length} entries`);

const locations = convertLocations();
writeJson("locations.json", locations);
console.log(`  locations.json: ${Object.keys(locations).length} entries`);

const laws = convertLaws();
writeJson("laws.json", laws);
console.log(
  `  laws.json: ${Object.keys(laws.laws as object).length} laws, ${Object.keys(laws.crimes as object).length} crimes, ${Object.keys(laws.views as object).length} views`,
);

const bodies = convertBodies();
writeJson("bodies.json", bodies);
console.log(
  `  bodies.json: ${Object.keys(bodies.organs as object).length} organs, ${Object.keys(bodies.bodyParts as object).length} body parts, ${Object.keys(bodies.species as object).length} species`,
);

const nation = convertNation();
writeJson("nation.json", nation);
console.log(
  `  nation.json: ${(nation.states as unknown[]).length} states, ${(nation.cities as unknown[]).length} cities`,
);

const names = convertNames();
writeJson("names.json", names);
console.log(
  `  names.json: ${(names.firstNamesMale as string[]).length} male, ${(names.firstNamesFemale as string[]).length} female, ${(names.firstNamesNeutral as string[]).length} neutral, ${(names.firstNamesPatriarch as string[]).length} patriarch, ${(names.surnames as string[]).length} surnames, ${(names.surnamesArchconservative as string[]).length} archconservative surnames`,
);

const news = convertNews();
writeJson("news.json", news);
console.log(
  `  news.json: ${Object.keys(news.siteActions as object).length} site actions, ${Object.keys(news.storyTypes as object).length} story types`,
);

const base = convertBase();
writeJson("base.json", base);
console.log(
  `  base.json: ${Object.keys(base.vars as object).length} vars, ${Object.keys(base.attributes as object).length} attributes, ${Object.keys(base.skills as object).length} skills`,
);

const locationGen = convertLocationGen();
writeJson("locationGen.json", locationGen);
console.log(
  `  locationGen.json: ${Object.keys(locationGen).length} map scripts`,
);

const portraits = convertPortraits();
writeJson("portraits.json", portraits);
console.log(`  portraits.json: ${portraits.length} portrait parts`);

const mapSpecials = convertMapSpecials();
writeJson("mapSpecials.json", mapSpecials);
console.log(`  mapSpecials.json: ${Object.keys(mapSpecials).length} specials`);

console.log("\nDone! All 13 JSON files written to data/");
