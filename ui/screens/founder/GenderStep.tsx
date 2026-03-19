"use client";

import { useState, useEffect, useCallback } from "react";

interface GenderStepProps {
  onNext: (data: { gender: string }) => void;
  onBack: () => void;
}

const GENDERS = [
  { label: "Male", value: "MALE", color: "#41fafa" },
  { label: "Female", value: "FEMALE", color: "magenta" },
  { label: "It's Complicated", value: "NEUTRAL", color: "yellow" },
] as const;

export function GenderStep({ onNext, onBack }: GenderStepProps) {
  const [genderIndex, setGenderIndex] = useState(0);

  const cycleGender = useCallback(() => {
    setGenderIndex((i) => (i + 1) % GENDERS.length);
  }, []);

  const handleSubmit = useCallback(() => {
    onNext({ gender: GENDERS[genderIndex].value });
  }, [genderIndex, onNext]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      switch (e.key.toLowerCase()) {
        case "c":
          cycleGender();
          break;
        case "escape":
          onBack();
          break;
        default:
          handleSubmit();
          break;
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [cycleGender, handleSubmit, onBack]);

  const current = GENDERS[genderIndex];

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: "16px" }}>
        The Founder of the Liberal Crime Squad
      </div>
      <br />
      <div className="answer-option" onClick={cycleGender}>
        {"SEX: "}
        <span style={{ color: current.color }}>{current.label}</span>
        <span className="option-gray">
          (Press C to change your sex at birth)
        </span>
      </div>
      <br />
      <br />
      <div style={{ textAlign: "center", color: "gray" }}>
        Press any other key to continue...
      </div>
    </div>
  );
}
