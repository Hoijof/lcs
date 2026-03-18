"use client";

import { useState } from "react";

const DEFAULT_SLOGAN = "We need a slogan!";

interface SloganStepProps {
  onNext: (data: { slogan: string }) => void;
  onBack: () => void;
}

export function SloganStep({ onNext, onBack }: SloganStepProps) {
  const [slogan, setSlogan] = useState(DEFAULT_SLOGAN);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNext({ slogan: slogan.trim() || DEFAULT_SLOGAN });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <h2 className="text-xl text-white">Choose Your Slogan</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="slogan" className="text-green-400 font-mono">
          Slogan
        </label>
        <input
          id="slogan"
          type="text"
          value={slogan}
          onChange={(e) => setSlogan(e.target.value)}
          className="bg-black border border-green-400 text-green-400 px-3 py-2 font-mono focus:outline-none focus:border-white"
          maxLength={80}
        />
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
          type="submit"
          className="px-6 py-2 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono"
        >
          Start Game
        </button>
      </div>
    </form>
  );
}
