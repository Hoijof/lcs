"use client";

import { useState } from "react";

type AttrName =
  | "HEART"
  | "WISDOM"
  | "HEALTH"
  | "STRENGTH"
  | "AGILITY"
  | "INTELLIGENCE"
  | "CHARISMA";

interface ClassStepData {
  attributes: Record<string, number>;
  skill: string;
  skillLevel: number;
}

interface ClassStepProps {
  onNext: (data: ClassStepData) => void;
  onBack: () => void;
}

const ATTR_NAMES: (AttrName)[] = [
  "HEART",
  "WISDOM",
  "HEALTH",
  "STRENGTH",
  "AGILITY",
  "INTELLIGENCE",
  "CHARISMA",
];

const TOTAL_POINTS = 40;
const MIN_ATTR = 1;
const MAX_ATTR = 15;
const ATTR_COUNT = 7;
const DEFAULT_ATTR = 1;

interface ClassPreset {
  label: string;
  attributes: Record<string, number>;
  skill: string;
  skillLevel: number;
}

const PRESETS: ClassPreset[] = [
  {
    label: "Activist",
    attributes: {
      HEART: 8,
      WISDOM: 2,
      HEALTH: 5,
      STRENGTH: 4,
      AGILITY: 5,
      INTELLIGENCE: 6,
      CHARISMA: 10,
    },
    skill: "PERSUASION",
    skillLevel: 4,
  },
  {
    label: "Politician",
    attributes: {
      HEART: 4,
      WISDOM: 6,
      HEALTH: 4,
      STRENGTH: 3,
      AGILITY: 3,
      INTELLIGENCE: 8,
      CHARISMA: 12,
    },
    skill: "LAW",
    skillLevel: 4,
  },
  {
    label: "Gang Member",
    attributes: {
      HEART: 6,
      WISDOM: 3,
      HEALTH: 7,
      STRENGTH: 8,
      AGILITY: 7,
      INTELLIGENCE: 4,
      CHARISMA: 5,
    },
    skill: "STREET_SENSE",
    skillLevel: 4,
  },
  {
    label: "Student",
    attributes: {
      HEART: 7,
      WISDOM: 3,
      HEALTH: 4,
      STRENGTH: 3,
      AGILITY: 4,
      INTELLIGENCE: 10,
      CHARISMA: 9,
    },
    skill: "WRITING",
    skillLevel: 4,
  },
  {
    label: "Musician",
    attributes: {
      HEART: 8,
      WISDOM: 2,
      HEALTH: 4,
      STRENGTH: 3,
      AGILITY: 5,
      INTELLIGENCE: 5,
      CHARISMA: 13,
    },
    skill: "MUSIC",
    skillLevel: 6,
  },
  {
    label: "Hacker",
    attributes: {
      HEART: 5,
      WISDOM: 4,
      HEALTH: 4,
      STRENGTH: 3,
      AGILITY: 4,
      INTELLIGENCE: 12,
      CHARISMA: 8,
    },
    skill: "COMPUTERS",
    skillLevel: 6,
  },
];

function makeDefaultAttrs(): Record<string, number> {
  return {
    HEART: DEFAULT_ATTR,
    WISDOM: DEFAULT_ATTR,
    HEALTH: DEFAULT_ATTR,
    STRENGTH: DEFAULT_ATTR,
    AGILITY: DEFAULT_ATTR,
    INTELLIGENCE: DEFAULT_ATTR,
    CHARISMA: DEFAULT_ATTR,
  };
}

export function ClassStep({ onNext, onBack }: ClassStepProps) {
  const [customMode, setCustomMode] = useState(false);
  const [attrs, setAttrs] = useState<Record<string, number>>(makeDefaultAttrs);

  const spent = ATTR_NAMES.reduce((sum, k) => sum + attrs[k], 0);
  const remaining = TOTAL_POINTS - spent;

  function handlePreset(preset: ClassPreset) {
    onNext({
      attributes: preset.attributes,
      skill: preset.skill,
      skillLevel: preset.skillLevel,
    });
  }

  function handleCustom() {
    setCustomMode(true);
  }

  function increment(attr: AttrName) {
    setAttrs((prev) => {
      if (prev[attr] >= MAX_ATTR) return prev;
      if (remaining <= 0) return prev;
      return { ...prev, [attr]: prev[attr] + 1 };
    });
  }

  function decrement(attr: AttrName) {
    setAttrs((prev) => {
      if (prev[attr] <= MIN_ATTR) return prev;
      return { ...prev, [attr]: prev[attr] - 1 };
    });
  }

  function handleConfirm() {
    onNext({ attributes: attrs, skill: "", skillLevel: 0 });
  }

  if (customMode) {
    return (
      <div className="flex flex-col gap-6">
        <h2 className="text-xl text-white">Customize Your Attributes</h2>
        <p className="text-green-400 font-mono">
          Points remaining: {remaining}
        </p>
        <div className="flex flex-col gap-3">
          {ATTR_NAMES.map((attr) => (
            <div key={attr} className="flex items-center gap-4">
              <span className="text-green-400 font-mono w-16">
                {attr.charAt(0) + attr.slice(1).toLowerCase()}
              </span>
              <button
                type="button"
                data-testid={`attr-${attr}-minus`}
                onClick={() => decrement(attr)}
                disabled={attrs[attr] <= MIN_ATTR}
                className="px-2 py-1 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono disabled:opacity-30 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span
                data-testid={`attr-${attr}-value`}
                className="text-white font-mono w-4 text-center"
              >
                {attrs[attr]}
              </span>
              <button
                type="button"
                data-testid={`attr-${attr}-plus`}
                onClick={() => increment(attr)}
                disabled={attrs[attr] >= MAX_ATTR || remaining <= 0}
                className="px-2 py-1 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono disabled:opacity-30 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
          >
            Back
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={remaining !== 0}
            className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Confirm
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">Choose Your Background</h2>
      <div className="flex flex-col gap-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handlePreset(preset)}
            className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left"
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={handleCustom}
          className="px-6 py-2 border border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black transition-colors font-mono text-left"
        >
          Custom
        </button>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono"
        >
          Back
        </button>
      </div>
    </div>
  );
}
