"use client";

import { useState } from "react";
import { NameStep } from "@/ui/screens/founder/NameStep";
import { GenderStep } from "@/ui/screens/founder/GenderStep";
import { ClassStep } from "@/ui/screens/founder/ClassStep";
import { DifficultyStep } from "@/ui/screens/founder/DifficultyStep";
import { SloganStep } from "@/ui/screens/founder/SloganStep";
import type { GameFlag } from "@/engine/types/enums";

export interface FounderData {
  givenName: string;
  surname: string;
  gender: string;
  classAttributes: Record<string, number>;
  classSkill: string;
  classSkillLevel: number;
  difficulty: GameFlag;
  slogan: string;
}

interface FounderQuestionsProps {
  onComplete: (data: FounderData) => void;
  onCancel: () => void;
}

type Step = "name" | "gender" | "class" | "difficulty" | "slogan";

const STEP_ORDER: Step[] = ["name", "gender", "class", "difficulty", "slogan"];

export function FounderQuestions({
  onComplete,
  onCancel,
}: FounderQuestionsProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<Partial<FounderData>>({});

  const currentStep = STEP_ORDER[stepIndex];

  function advance(stepData: Partial<FounderData>) {
    const merged = { ...data, ...stepData };
    setData(merged);

    if (stepIndex === STEP_ORDER.length - 1) {
      onComplete(merged as FounderData);
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  function goBack() {
    if (stepIndex === 0) {
      onCancel();
    } else {
      setStepIndex((i) => i - 1);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-green-400 font-mono">
      <div className="w-full max-w-lg px-6">
        <p className="text-xs text-gray-600 mb-6">
          Step {stepIndex + 1} of {STEP_ORDER.length}
        </p>
        {currentStep === "name" && (
          <NameStep
            onNext={(d) => advance(d)}
            onBack={goBack}
            initial={
              data.givenName
                ? { givenName: data.givenName, surname: data.surname ?? "" }
                : undefined
            }
          />
        )}
        {currentStep === "gender" && (
          <GenderStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
        {currentStep === "class" && (
          <ClassStep
            onNext={(d) =>
              advance({
                classAttributes: d.attributes,
                classSkill: d.skill,
                classSkillLevel: d.skillLevel,
              })
            }
            onBack={goBack}
          />
        )}
        {currentStep === "difficulty" && (
          <DifficultyStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
        {currentStep === "slogan" && (
          <SloganStep onNext={(d) => advance(d)} onBack={goBack} />
        )}
      </div>
    </div>
  );
}
