import { describe, it, expect } from "vitest";
import type {
	CreatureInfo,
	Squad,
	LCSState,
	Government,
	PublicState,
	NewsStory,
	Weapon,
	Armor,
	SafeHouseState,
	TileData,
	GameDate,
	CreatureDef,
	ItemDef,
	LocationDef,
	AttackDef,
} from "@/engine/types/interfaces";
import { Alignment } from "@/engine/types/enums";

describe("Type definitions compile", () => {
	it("CreatureInfo has required fields", () => {
		const info: CreatureInfo = {
			givenName: "John",
			surname: "Doe",
			alias: "",
			typeName: "Liberal",
			encounterName: "Liberal",
			alignment: Alignment.LIBERAL,
			genderLiberal: "MALE",
			genderConservative: "MALE",
			flags: new Set(),
			workLocation: null,
		};
		expect(info.givenName).toBe("John");
	});

	it("Squad has required fields", () => {
		const squad: Squad = {
			name: "Alpha",
			members: [],
			homeBase: null,
			target: null,
		};
		expect(squad.name).toBe("Alpha");
	});

	it("GameDate has required fields", () => {
		const date: GameDate = { year: 2017, month: 1, day: 1 };
		expect(date.year).toBe(2017);
	});

	it("NewsStory has required fields", () => {
		const story: NewsStory = {
			type: "SQUAD_SITE",
			claimed: false,
			positive: false,
			politicsLevel: 0,
			violenceLevel: 50,
			priority: 10,
			page: 1,
			headline: "Raid at Police Station",
			text: "Details...",
			crimes: new Map(),
		};
		expect(story.headline).toBe("Raid at Police Station");
	});
});
