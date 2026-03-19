"use client";

import { useState, useEffect, useCallback } from "react";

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

const ATTR_NAMES: AttrName[] = [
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
const DEFAULT_ATTR = 1;

interface ClassPreset {
  label: string;
  key: string;
  attributes: Record<string, number>;
  skill: string;
  skillLevel: number;
}

const PRESETS: ClassPreset[] = [
  {
    label: "Activist",
    key: "a",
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
    key: "b",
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
    key: "c",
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
    key: "d",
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
    key: "e",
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
    key: "f",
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
  const [selectedAttr, setSelectedAttr] = useState(0);

  const spent = ATTR_NAMES.reduce((sum, k) => sum + attrs[k], 0);
  const remaining = TOTAL_POINTS - spent;

  const handlePreset = useCallback(
    (preset: ClassPreset) => {
      onNext({
        attributes: preset.attributes,
        skill: preset.skill,
        skillLevel: preset.skillLevel,
      });
    },
    [onNext],
  );

  const handleConfirm = useCallback(() => {
    if (remaining !== 0) return;
    onNext({ attributes: attrs, skill: "", skillLevel: 0 });
  }, [attrs, remaining, onNext]);

  useEffect(() => {
    if (customMode) return;
    function handleKeyDown(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      const preset = PRESETS.find((p) => p.key === key);
      if (preset) {
        handlePreset(preset);
      } else if (key === "g") {
        setCustomMode(true);
      } else if (key === "escape") {
        onBack();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [customMode, handlePreset, onBack]);

  useEffect(() => {
    if (!customMode) return;
    function handleKeyDown(e: KeyboardEvent) {
      switch (e.key) {
        case "ArrowUp":
          setSelectedAttr((i) => Math.max(0, i - 1));
          break;
        case "ArrowDown":
          setSelectedAttr((i) => Math.min(ATTR_NAMES.length - 1, i + 1));
          break;
        case "ArrowRight":
        case "+":
          setAttrs((prev) => {
            const attr = ATTR_NAMES[selectedAttr];
            if (prev[attr] >= MAX_ATTR || remaining <= 0) return prev;
            return { ...prev, [attr]: prev[attr] + 1 };
          });
          break;
        case "ArrowLeft":
        case "-":
          setAttrs((prev) => {
            const attr = ATTR_NAMES[selectedAttr];
            if (prev[attr] <= MIN_ATTR) return prev;
            return { ...prev, [attr]: prev[attr] - 1 };
          });
          break;
        case "Enter":
          handleConfirm();
          break;
        case "Escape":
          onBack();
          break;
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [customMode, selectedAttr, remaining, handleConfirm, onBack]);

  if (customMode) {
    return (
      <div>
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          Customize Your Attributes
        </div>
        <br />
        <div style={{ textAlign: "center", marginBottom: "8px" }}>
          Points remaining: {remaining}
        </div>
        <br />
        {ATTR_NAMES.map((attr, i) => (
          <div
            key={attr}
            className="answer-option"
            style={{
              backgroundColor: i === selectedAttr ? "#222" : "transparent",
              padding: "2px 8px",
            }}
            onClick={() => setSelectedAttr(i)}
          >
            <span style={{ display: "inline-block", width: "140px" }}>
              {attr.charAt(0) + attr.slice(1).toLowerCase()}
            </span>
            <span
              style={{ cursor: "pointer", marginRight: "8px" }}
              onClick={(e) => {
                e.stopPropagation();
                setAttrs((prev) => {
                  if (prev[attr] <= MIN_ATTR) return prev;
                  return { ...prev, [attr]: prev[attr] - 1 };
                });
              }}
            >
              {"[-]"}
            </span>
            <span
              data-testid={`attr-${attr}-value`}
              style={{
                display: "inline-block",
                width: "24px",
                textAlign: "center",
              }}
            >
              {attrs[attr]}
            </span>
            <span
              style={{ cursor: "pointer", marginLeft: "8px" }}
              onClick={(e) => {
                e.stopPropagation();
                setAttrs((prev) => {
                  if (prev[attr] >= MAX_ATTR || remaining <= 0) return prev;
                  return { ...prev, [attr]: prev[attr] + 1 };
                });
              }}
            >
              {"[+]"}
            </span>
          </div>
        ))}
        <br />
        <div
          style={{
            textAlign: "center",
            color: remaining === 0 ? "white" : "gray",
          }}
        >
          {remaining === 0 ? (
            <span
              className="answer-option"
              onClick={handleConfirm}
              style={{ textAlign: "center" }}
            >
              Press ENTER to confirm
            </span>
          ) : (
            "Allocate all points to continue"
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        Choose Your Background
      </div>
      <br />
      {PRESETS.map((preset) => (
        <div
          key={preset.label}
          className="answer-option"
          onClick={() => handlePreset(preset)}
        >
          {`${preset.key.toUpperCase()} - ${preset.label}`}
          <span className="option-gray">
            {`(${preset.skill.replace("_", " ").toLowerCase()})`}
          </span>
        </div>
      ))}
      <br />
      <div
        className="answer-option"
        onClick={() => setCustomMode(true)}
        style={{ color: "yellow" }}
      >
        G - Custom (allocate your own attributes)
      </div>
      <br />
      <div style={{ textAlign: "center", color: "gray" }}>
        Press ESC to go back
      </div>
    </div>
  );
}
