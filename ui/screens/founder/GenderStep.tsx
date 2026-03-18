"use client";

interface GenderStepProps {
  onNext: (data: { gender: string }) => void;
  onBack: () => void;
}

const GENDERS = [
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Non-binary", value: "NEUTRAL" },
] as const;

export function GenderStep({ onNext, onBack }: GenderStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl text-white">What is your gender?</h2>
      <div className="flex flex-col gap-3">
        {GENDERS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => onNext({ gender: value })}
            className="px-6 py-3 border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors font-mono text-left"
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onBack}
        className="px-6 py-2 border border-gray-600 text-gray-400 hover:text-white hover:border-white transition-colors font-mono self-start"
      >
        Back
      </button>
    </div>
  );
}
