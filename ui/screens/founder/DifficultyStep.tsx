"use client";

import { useState, useEffect, useCallback } from "react";
import { GameFlag } from "@/engine/types/enums";

interface DifficultyStepProps {
  onNext: (data: { difficulty: GameFlag }) => void;
  onBack: () => void;
}

const DIFFICULTY_OPTIONS = [
  {
    key: "a",
    label: "Classic Mode: No Conservative Crime Squad.",
    flag: GameFlag.NORMAL,
  },
  {
    key: "b",
    label:
      "We Didn't Start The Fire: The CCS starts active and extremely strong.",
    flag: GameFlag.NORMAL,
  },
  {
    key: "c",
    label:
      "Nightmare Mode: Liberalism is forgotten. Is it too late to fight back?",
    flag: GameFlag.NIGHTMARE,
  },
  {
    key: "d",
    label: "Extended Endgame: Prevent Liberals from passing term limits.",
    flag: GameFlag.NORMAL,
  },
  {
    key: "e",
    label: "Marathon Mode: Prevent Liberals from purging the Supreme Court.",
    flag: GameFlag.NO_CCS,
  },
];

export function DifficultyStep({ onNext, onBack }: DifficultyStepProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({
    a: false,
    b: false,
    c: false,
    d: false,
    e: false,
  });

  const toggleOption = useCallback((key: string) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleContinue = useCallback(() => {
    let flag = GameFlag.NORMAL;
    if (checked.c) flag = GameFlag.NIGHTMARE;
    else if (checked.a) flag = GameFlag.NO_CCS;
    onNext({ difficulty: flag });
  }, [checked, onNext]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      if (key in checked) {
        toggleOption(key);
      } else if (key === "escape") {
        onBack();
      } else {
        handleContinue();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [checked, toggleOption, handleContinue, onBack]);

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        New Game of Liberal Crime Squad: Advanced Gameplay Options
      </div>
      <br />
      {DIFFICULTY_OPTIONS.map((opt) => (
        <div
          key={opt.key}
          className="answer-option"
          onClick={() => toggleOption(opt.key)}
        >
          {checked[opt.key] ? "[X]" : "[ ]"} {opt.key.toUpperCase()} -{" "}
          {opt.label}
        </div>
      ))}
      <br />
      <br />
      <div style={{ textAlign: "center", color: "gray" }}>
        Press any other key to continue...
      </div>
    </div>
  );
}
