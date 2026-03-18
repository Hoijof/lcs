"use client";

import { GameFlag } from "@/engine/types/enums";

interface DifficultyStepProps {
  onNext: (data: { difficulty: GameFlag }) => void;
  onBack: () => void;
}

const DIFFICULTY_OPTIONS = [
  {
    label: "Normal",
    flag: GameFlag.NORMAL,
    description: "The standard Liberal Crime Squad experience.",
  },
  {
    label: "Nightmare",
    flag: GameFlag.NIGHTMARE,
    description: "Harder opposition, fewer resources. For veterans only.",
  },
  {
    label: "No CCS",
    flag: GameFlag.NO_CCS,
    description:
      "Play without the Conservative Crime Squad as a rival faction.",
  },
];

export function DifficultyStep({ onNext, onBack }: DifficultyStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">Choose Difficulty</h2>
      <div className="flex flex-col gap-3">
        {DIFFICULTY_OPTIONS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => onNext({ difficulty: opt.flag })}
            className="px-6 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left flex flex-col gap-1"
          >
            <span className="font-bold">{opt.label}</span>
            <span className="text-sm opacity-80">{opt.description}</span>
          </button>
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
      </div>
    </div>
  );
}
